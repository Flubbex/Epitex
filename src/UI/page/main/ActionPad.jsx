import { useEffect, useState } from "react"

const Action = ({label,action,active=false}) => (
    <button className={"btn w-100 border text-light "+(active?"bg-primary":"bg-dark")} onClick={action}>{label}</button>
)
const ActionPad = ({ui}) => {
    const [action,setAction] = useState(ui.action)
    const createAction = (targetAction) => ()=> ui.set("action",targetAction)

    const updateAction = (e) => setAction(e)
    useEffect(()=>{
        ui.on("updated_action", updateAction)
        
        return ()=> ui.off("updated_action",updateAction)
    },[ui])

    return (
        <div className="bg-dark h-100 w-50 d-flex">
            <Action label="Look" action={createAction("look")} active={action==="look"}/>
            <Action label="Use" action={createAction("use")} active={action==="use"}/>
            <Action label="Take" action={createAction("take")} active={action==="take"}/>
            <Action label="Attack" action={createAction("kill")} active={action==="kill"}/>
            
        </div>
    )
}

export default ActionPad