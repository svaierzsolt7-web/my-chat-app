// A capability description is not proof of implementation or permission.
export const capabilityCatalog = [
 ["conversation","General reasoning, writing, translation, education and creative assistance",[]],
 ["research","Web search, source comparison and cited research",["web.search"]],
 ["memory","Historical context and user-controlled persistent memory",["memory.read","memory.write"]],
 ["vision","Image and screenshot understanding",["vision.analyze"]],
 ["image","Image generation and editing",["image.generate","image.edit"]],
 ["voice","Speech recognition and generation",["audio.transcribe","audio.speak"]],
 ["screen","Screen, camera and video understanding",["screen.inspect"]],
 ["documents","Document reading, creation and conversion",["document.read","document.create"]],
 ["data","Data analysis, spreadsheets and visualisation",["data.analyze","artifact.create"]],
 ["engineering","Repository development, debugging and testing",["workspace.read","workspace.write","workspace.check"]],
 ["sites","Website creation and publishing",["site.build","site.publish"]],
 ["computer","Authorised local computer and browser operations",["computer.execute","browser.navigate"]],
 ["automation","Scheduled tasks and persistent agents",["task.schedule"]],
 ["integrations","Connected applications and MCP",["integration.invoke"]],
 ["email","Email search, organisation and authorised sending",["email.search","email.send"]],
 ["calendar","Calendar and productivity",["calendar.read","calendar.write"]],
 ["projects","Project files, context and collaboration",["project.read","project.write"]],
 ["live","Shopping, travel, weather and current information",["web.search"]],
 ["interfaces","Interactive charts, forms and previews",["ui.render"]],
 ["blender","3D scene creation and editing",["blender.execute"]],
] as const;
export function availableCapabilities(registered:ReadonlySet<string>){
 return capabilityCatalog.map(([id,description,required])=>({
 id,description,available:required.every(tool=>registered.has(tool)),
 missing:required.filter(tool=>!registered.has(tool))
 }));
}
