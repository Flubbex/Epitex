import { useEffect, useState } from "react"

import Editor from '@monaco-editor/react'

const GameEditor = ({ engine }) => {
    const [gameEditor,setGameEditor] = useState(engine.game.editor)
    const [targetKey, setTargetKey] = useState(0)

    const [content,setContent] = useState("")

    const onEditorUpdated = (updatedEditor) => {
        window.dbg("React#Editor","Editor got an update")
        setGameEditor(updatedEditor)
        setContent(updatedEditor.content)
        
    }

    const onContentUpdated = (e) => setContent(e)

    const onGameUpdated = (updatedGame) => {
        window.dbg("React#Editor","Setting game")
        
        setGameEditor(updatedGame.editor)
        setContent(updatedGame.editor.content)

        updatedGame.editor.on("content_updated", onContentUpdated)
        updatedGame.editor.on("updated", onEditorUpdated)

        return () => {
            window.dbg("React#Editor","Setting game cleanup")
            gameEditor.off("content_updated",onContentUpdated)
            gameEditor.off("updated",onEditorUpdated)
        }
    }

    useEffect(()=>{
        window.dbg("React#Editor","Running effect")
        engine.on("started",onGameUpdated)

        if (game)
            onGameUpdated(game)

        return () => engine.off("started",onGameUpdated)
    },[engine])
    
    const isSelected = (key,obj) => {
        const isTargetObj = obj === gameEditor.targetObject
        const isType = key === "scripted" ? gameEditor.targetType === "script" : gameEditor.targetType === "obj"
        return isTargetObj && isType
    }
    const buttonClass = (key,obj) => {
        const base = "btn-solid m-0 mb-1 w-100 "
        return base + (isSelected(key,obj) ? "theme-primary" : "theme-dark")
    }
    return (
        <div className="container-fluid p-0" style={{height:"95vh"}}>
            <div className="row">
                <div className="col-3 bg-secondary">
                    <div className="p-4" style={{height:"95vh",overflowX:"none",overflowY:"scroll"}}>
                        {
                            Object.keys(gameEditor.subList)
                            .filter((key) => gameEditor.subList[key].length )
                            .map((key)=>(
                                <div key={key}>
                                    <p className="bold">{key}</p>

                                    { 
                                        gameEditor.subList[key].map( (obj) => (
                                            <button type="button" 
                                            className={buttonClass(key,obj)} 
                                            onClick={()=>!isSelected(key,obj) && gameEditor.setTarget(obj,key!=="scripted") }
                                            key={obj.id}>{obj.name}</button>
                                        ))
                                    }
                                </div>

                            ))
                        }
                    </div>
                </div>
                <div className="col-9">
                    <Editor theme="vs-dark"
                             height="85vh"
                            language={gameEditor.targetLanguage} 
                            value= {content} 
                            onChange={(e) => gameEditor.setContent(e) } />
                    <div className="mt-4" style={{height:"5vh"}}>
                        <button className="btn-solid theme-primary w-100" style={{height:"100%"}} onClick={()=>gameEditor.saveChanges()}>Save</button>
                    </div>
                </div>
                
            </div>
        </div>
    )
}

export default GameEditor
