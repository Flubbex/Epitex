import Emitter from "../class/emitter.js"

export default class EditorModule extends Emitter {
    objList = []

    content = ""
    targetObject = null
    targetLanguage = "javascript"
    targetType = null 

    subList = {}

    constructor(game){
        super()
        game.on("registered",() => this.update(game) )

        this.update(game)
    }

    update(game){
        window.dbg("EditorModule","Updating")
        this.objList = Object.keys(game.byId)
                             .map((key) => game.byId[key])
                            .sort((a,b) => a.name.localeCompare(b.name) )

        this.subList["game"] = [game.save()]

        this.subList["scripted"] = 
            [ {name:"Game",script:game.script.source,id:"!GAME"} ].concat(
            this.objList.filter((e) => e.script )
            )
        this.subList["room"] = this.objList.filter((e) => e.type === "room")
        this.subList["npc"] = this.objList.filter((e) => e.type === "npc")
        this.subList["item"] = this.objList.filter((e) => e.type === "item")
        this.subList["menu"] = this.objList.filter((e) => e.type === "menu")
    
        if (this.targetObject === null)
            this.setTargetScript( this.subList["scripted"][0] )
        this.emit("updated", this)
    }

    setTargetObject(obj){
        window.dbg("EditorModule","Targetting object")
        this.targetType = "obj"
        this.targetObject = obj 
        this.targetLanguage = "json"
        this.content = JSON.stringify(this.targetObject,null,2)
        this.emit("updated", this)
    }

    setTargetScript(obj){
        window.dbg("EditorModule","Targetting script")
        this.targetType = "script"
        this.targetObject = obj 
        this.targetLanguage = "javascript"
        this.content = this.targetObject.script
        this.emit("updated", this)
    }

    setTarget(obj,isScript){
        if (isScript)
            this.setTargetObject(obj)
        else
            this.setTargetScript(obj)
    }

    setContent(content){
        this.content = content 

        this.emit("updated_content",this.content)
    }

    saveTargetObject(){
        window.dbg("EditorModule","Saving object")
        let result = null
        try {
            result = JSON.parse(this.content)
        } catch (e){
            throw new Error(e)
        }

        if (result)
            this.emit("reload_object",this.targetObject,result)
    }

    saveTargetScript(){
        window.dbg("EditorModule","Saving script")
        
        if (this.targetObject.id === "!GAME"){
            this.emit("reload_script",this.content)
        }
        else{
            this.targetObject.script = this.content 
            this.emit("reload_object_script",this.targetObject)
        }
    }

    saveChanges(){
        if (this.targetType === "obj")
            this.saveTargetObject()
        else 
            this.saveTargetScript()
    }
}