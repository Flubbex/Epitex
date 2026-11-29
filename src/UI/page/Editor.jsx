import { useEffect, useState } from "react"

import Editor from '@monaco-editor/react'

const GameEditor = ({ engine }) => {
    const [gameEditor,setGameEditor] = useState(engine.game.editor)
    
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
    
    return (
        <div className="container-fluid p-0" style={{height:"95vh"}}>
            <div className="row h-100 ">
                <div className="col-3 bg-secondary">
                    <div style={{height:"100%",overflowX:"none",overflowY:"scroll"}}>
                        {
                            Object.keys(gameEditor.subList).map((key)=>(
                                <div className="p-2" key={key}>
                                    <p className="bold">{key}</p>

                                    { 
                                        gameEditor.subList[key].map( (obj) => (
                                            <button className="btn m-0 mb-1 w-100" 
                                            onClick={()=>gameEditor.setTarget(obj,key!=="scripted")}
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
                             height="89vh"
                            language={gameEditor.targetLanguage} 
                            value= {content} 
                            onChange={(e) => gameEditor.setContent(e) } />
                    <div style={{height:"5vh"}}>
                        <button className="btn-solid theme-primary w-100" style={{height:"100%"}} onClick={()=>gameEditor.saveChanges()}>Save</button>
                    </div>
                </div>
                
            </div>
        </div>
    )
}

export default GameEditor
