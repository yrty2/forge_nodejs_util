const path_constant="/mnt/c/moddev";
var genpath=path_constant;
var exitBool=false;
const tools=["pickaxe","shovel","axe","hoe"];
const data={
    projectname:"",
    block:"",
    match_tools:"",
    loot_only_with_match_tools:false
}
const readline=require("readline");
const rl=readline.createInterface({
  input:process.stdin,
  output:process.stdout
});
function quest(message,fun,call){
    rl.question(message,(input)=>{
        fun(input);
        if(exitBool){
            console.log("プロセスはエラーにより停止されました。");
        }else{
            call();
        }
    });
}
function ask(message,fun,call){
    rl.question(message+" [Y/n]",(input)=>{
        fun(input=="Y");
        call();
    });
}
function fileExists(path){
    const fs = require("fs");
    let a=fs.existsSync(path);
    if(!a){
        console.log(path+"は存在しません！");
    }
    return a;
}
function apro(e){
    data.projectname=e;
    genpath+="/"+e;
}
function abro(e){
    const A=fileExists(genpath+"/src/main/resources/assets/"+data.projectname+"/textures/block/"+e+".png");
    const B=fileExists(genpath+"/src/main/resources/assets/"+data.projectname+"/blockstates/"+e+".json");
    if(A && !B){
    data.block=e;
    }
    if(!A){
        exitBool=true;
        console.log(e+"のテクスチャが存在しません！");
    }else if(B){
        exitBool=true;
        console.log(e+"はすでに追加されています！");
    }
}
function tlro(e){
    if(tools.indexOf(e)==-1){
        exitBool=true;
        console.log("存在しないツールタグです！");
        console.log("使用可能: "+tools.toString());
    }else{
        if(fileExists(genpath+"/src/main/resources/data/minecraft/tags/blocks/mineable/"+e+".json")){
            data.match_tools+=e;
        }else{
            exitBool=true;
            console.log("mineable/"+e+".jsonが存在しません！");
        }
    }
}
function generate(data){
    const fs=require("fs");
    fs.writeFileSync(genpath+"/src/main/resources/assets/"+data.projectname+"/blockstates/"+data.block+".json",
`{
  "variants": {
    "": {
      "model": "${data.projectname}:block/${data.block}"
    }
  }
}`);
    fs.writeFileSync(genpath+"/src/main/resources/assets/"+data.projectname+"/models/block/"+data.block+".json",
`{
  "parent": "minecraft:block/cube_all",
  "textures": {
    "all": "${data.projectname}:block/${data.block}"
  }
}`);
    fs.writeFileSync(genpath+"/src/main/resources/assets/"+data.projectname+"/models/item/"+data.block+".json",
`{
  "parent": "${data.projectname}:block/${data.block}"
}`);
    fs.writeFileSync(genpath+"/src/main/resources/data/"+data.projectname+"/loot_tables/blocks/"+data.block+".json",
`{
  "type": "minecraft:block",
  "pools": [
    {
      "bonus_rolls": 0.0,
      "conditions": [
        {
          "condition": "minecraft:survives_explosion"
        }
      ],
      "entries": [
        {
          "type": "minecraft:item",
          "name": "${data.projectname}:${data.block}"
        }
      ],
      "rolls": 1.0
    }
  ],
  "random_sequence": "${data.projectname}:blocks/${data.block}"
}`);
    const text=fs.readFileSync(genpath+"/src/main/resources/data/minecraft/tags/blocks/mineable/"+data.match_tools+".json", "utf8");
    const obj=JSON.parse(text);
    obj.values.push(`${data.projectname}:${data.block}`);
    fs.writeFileSync(
    genpath+"/src/main/resources/data/minecraft/tags/blocks/mineable/"+data.match_tools+".json",
    JSON.stringify(obj, null, 2)
    );
    console.log(data.projectname+":ブロック"+data.block+"が生成されました");
}
quest("プロジェクト名: ",e=>apro(e),
()=>quest("ブロック名: ",e=>abro(e),
()=>quest("ツールタグ: ",e=>tlro(e),
//()=>ask("ツールでのみドロップ？",e=>data.loot_only_with_match_tools=e,
()=>ask("以上でよろしいでしょうか？",(input)=>{if(input){generate(data);}},()=>{rl.close();})
),
//),
),
);
