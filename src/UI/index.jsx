import { useState } from "react"

import Sidebar from "./Sidebar"
import Switch from "./Switch"

const App = ({ ui,engine }) => {
    const [route, setRoute] = useState("main")

    return (
        <>
            <div className="backdrop" id="backdrop_1"></div>
            <div className="backdrop" id="backdrop_2"></div>
            <div className="backdrop" id="backdrop_3"></div>

            <div className="container-fluid p-0" id="container">
                <div className="row d-none lg:d-block" id="router">
                    <Sidebar route={route} setRoute={setRoute} />
                </div>
                <Switch route={route} engine={engine} />
            </div>
        </>
    )
}
export default App
