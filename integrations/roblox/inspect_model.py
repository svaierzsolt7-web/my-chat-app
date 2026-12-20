"""Inspect a Roblox binary place or model. Run python inspect_model.py FILE.
No script sources are evaluated. On native Python, Zstd files require zstandard.
"""
import struct
import sys

MB = 1024 * 1024
LIMIT = 24 * MB


def check(ok):
    if not ok:
        raise ValueError("Unsupported, oversized or damaged Roblox binary")


class Reader:
    def __init__(self, data):
        self.data, self.pos = data, 0

    def take(self, size):
        end = self.pos + size
        check(size >= 0 and end <= len(self.data))
        out = self.data[self.pos:end]
        self.pos = end
        return out

    def u32(self):
        return struct.unpack("<I", self.take(4))[0]

    def string(self):
        size = self.u32()
        check(size <= 4096)
        return self.take(size).decode("utf8", "replace")

    def refs(self, count):
        # Interleaved big-endian, zig-zag encoded deltas.
        a, b, c, d = (self.take(count) for _ in range(4))
        value = 0
        for i in range(count):
            z = a[i] << 24 | b[i] << 16 | c[i] << 8 | d[i]
            value += (z >> 1) ^ -(z & 1)
            yield value


def lz4(data, size):
    r, out = Reader(data), bytearray()

    def length(n):
        if n == 15:
            while True:
                add = r.take(1)[0]
                n += add
                if add < 255:
                    break
        return n

    while r.pos < len(data):
        token = r.take(1)[0]
        literals = length(token >> 4)
        check(len(out) + literals <= size)
        out.extend(r.take(literals))
        if r.pos == len(data):
            break
        offset = int.from_bytes(r.take(2), "little")
        count = length(token & 15) + 4
        check(0 < offset <= len(out) and len(out) + count <= size)
        pattern = out[len(out)-offset:len(out)-offset+count]
        out.extend((pattern * (count // len(pattern) + 1))[:count])
    check(len(out) == size)
    return bytes(out)


def read_model(data):
    r = Reader(data)
    check(len(data) <= LIMIT and r.take(16) == b"<roblox!\x89\xff\r\n\x1a\n\0\0")
    classes, instances = r.u32(), r.u32()
    check(classes <= 4096 and instances <= 100000 and r.take(8) == bytes(8))
    ids, objects, props, parents = {}, {}, {}, {}
    total, chunks, named = 0, 0, 0
    while True:
        kind, packed, size = r.take(4), r.u32(), r.u32()
        total += size
        chunks += 1
        check(chunks <= 15000 and total <= LIMIT and r.u32() == 0)
        block = r.take(packed or size)
        if kind == b"END\0":
            check(block == b"</roblox>" and r.pos == len(data))
            break
        if kind not in (b"INST", b"PROP", b"PRNT"):
            continue
        if packed:
            if block.startswith(b"\x28\xb5\x2f\xfd"):
                import zstandard as zstd
                declared = zstd.frame_content_size(block)
                check(size > 0 and declared in (-1, size))
                block = zstd.ZstdDecompressor(max_window_size=LIMIT).decompress(block, max_output_size=size)
                check(len(block) == size)
            else:
                block = lz4(block, size)
        item = Reader(block)
        if kind == b"INST":
            number, label = item.u32(), item.string()
            flag, count = item.take(1)[0], item.u32()
            check(number not in ids and flag in (0, 1) and len(objects) + count <= instances)
            refs = list(item.refs(count))
            for ref in refs:
                check(ref >= 0 and ref not in objects)
                objects[ref] = [label, label]
            ids[number] = (label, refs)
        elif kind == b"PROP":
            number, key = item.u32(), item.string()
            check(number in ids)
            label, refs = ids[number]
            props[label] = props.get(label, 0) + 1
            if key == "Name" and item.take(1) == b"\x01":
                named += len(refs)
                check(named <= instances)
                for ref in refs:
                    objects[ref][1] = item.string()
        else:
            check(item.take(1) == b"\0" and item.u32() == instances and not parents)
            children = list(item.refs(instances))
            parents = dict(zip(children, item.refs(instances)))
    check(len(objects) == instances and len(ids) == classes and objects.keys() == parents.keys())
    check(all(p == -1 or p in objects for p in parents.values()))
    return objects, parents, ids, props


def summary(data):
    objs, parents, ids, props = read_model(data)
    rows = sorted(((len(refs), label) for label, refs in ids.values()), reverse=True)
    roots = [i for i in objs if parents[i] == -1]
    lines = [f"{len(objs)} instances · {len(rows)} classes · {len(roots)} roots"]
    for n, label in rows[:32]:
        lines.append(f"{label[:70]} × {n} ({props.get(label, 0)} property columns)")
    lines.append("Sample hierarchy (up to 24 objects)")
    for ref in list(objs)[:24]:
        path = []
        for _ in range(6):
            if ref == -1:
                break
            path.append(" ".join(objs[ref][1].split())[:50])
            ref = parents[ref]
        lines.append(("/" if ref == -1 else "…/") + "/".join(reversed(path)))
    return "\n".join(lines)


if __name__ == "__main__":
    try:
        with open(sys.argv[1] if len(sys.argv) > 1 else "/input.rbxm", "rb") as file:
            print(summary(file.read(LIMIT + 1)))
    except ImportError:
        print("Zstandard support is required for this file.")
        sys.exit(1)
    except (ValueError, OSError, RuntimeError, IndexError) as exc:
        print("Could not inspect this model.", str(exc)[:120])
        sys.exit(1)
