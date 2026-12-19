# Nexus 3D Studio (prototype)

Install nexus_studio.py using Blender 4.x Preferences > Add-ons > Install from Disk, then enable it. In the 3D viewport press N and select Nexus. Paste a JSON plan and click Build Nexus Plan.

Example:
```json
[{"shape":"cube","name":"Building","dimensions":[12,10,20],"location":[0,0,10],"color":[0.3,0.4,0.5,1]}]
```

The AI should emit a JSON array of up to 250 objects. Supported shapes: cube, sphere, cylinder, cone. Dimensions and location use Blender units; rotation uses degrees; color is RGBA in 0..1. The add-on validates the plan before building and does not execute arbitrary Python or access the network. Existing objects are not deleted.

Next: add owner-authenticated job delivery, explicit local pairing, scene inspection, rendering and export, and an owner-only Nexus UI. Never expose an arbitrary Python execution endpoint. Require local approval for destructive edits or file access. Keep the existing free model routing. Test in Blender before release.

Status: initial source prototype only; not yet runtime-tested or connected to the live Nexus service.
