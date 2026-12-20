import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

test("BodyBeat starts with synthetic landmarks, pauses and returns home",async({page})=>{
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const bundle=await build({
    absWorkingDir:fileURLToPath(new URL("../bodybeat/",import.meta.url)),
    entryPoints:["src/main.jsx"],outdir:"fixture",write:false,jsx:"automatic",bundle:true,
    define:{"process.env.NODE_ENV":'"production"'},
    plugins:[{name:"synthetic-pose",setup(b){
      b.onResolve({filter:/^@mediapipe\//},({path})=>path.includes("?url")?
        {path,namespace:"mock-url"}:{path:fileURLToPath(new URL("../bodybeat/tests/mockCamera.js",import.meta.url))});
      b.onLoad({filter:/.*/,namespace:"mock-url"},()=>({contents:'export default ""'}));
    }}]
  });
  await page.route("**/bodybeat-qa",r=>r.fulfill({contentType:"text/html",body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div>'}));
  await page.goto("/bodybeat-qa");
  await page.addStyleTag({content:bundle.outputFiles.find(f=>f.path.endsWith(".css")).text});
  await page.addScriptTag({content:bundle.outputFiles.find(f=>f.path.endsWith(".js")).text});
  const button=name=>page.getByRole("button",{name});
  await button(/Play together/i).click();
  await expect(button(/Teamwork/)).toHaveAttribute("aria-pressed","true");
  await button(/Back/).click();
  await button(/Dance Along/).click();
  await button(/Beat Match/).click();
  await button(/Play now/i).click();
  await expect(page.locator("#hud")).toBeVisible({timeout:12000});
  await expect(page.locator(".guided-cue")).toBeVisible({timeout:7500});
  await button(/PAUSE/).click();
  await button(/BACK TO/).click();
  await expect(button(/Play now/i)).toBeVisible();
  expect(errors).toEqual([]);
});
