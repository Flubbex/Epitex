import { useState } from "react"

import Sidebar from "./Sidebar"
import Switch from "./Switch"

const App = ({ ui,engine }) => {
    const [route, setRoute] = useState("main")

    return (
        <>
            <div className="backdrop" id="backdrop"></div>
            <div className="row d-none lg:d-block" id="router">
                <Sidebar route={route} setRoute={setRoute} />
            </div>
            <Switch route={route} engine={engine} />
        </>
    )
}
export default App
