import Main from "./page/main"
import Editor from "./page/Editor"
import Settings from "./page/Settings"

const Switch = ({ route, engine }) => {
    const ui = engine.ui
    return (
        <div className="row">
            <div className={"col " + (route === "editor" ? "" : "d-none")}>
                <Editor engine={engine} />
            </div>
            <div className={"col " + (route === "settings" ? "" : "d-none")}>
                <Settings ui={ui} />
            </div>
            <div className={"col " + (route === "main" ? "" : "d-none")}>
                <Main ui={ui} />
            </div>
        </div>
    )
}

export default Switch
