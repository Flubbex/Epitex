//Bomb-ass logo generated using https://patorjk.com/software/taag/

import commandConstructor from "./command"

const banana = {
    type: "img",
    src: "img/banana.gif",
    command: "playmusic s8MDNFaGfT4",
    width: "64",
    height: "64",
    style: { display: "inline", cursor: "pointer" },
}

const epiTextLogo = 
{type:"div",
className:"animate__animated animate__fadeIn fg-primary",
content:`                                        
 ▄▄▄▄▄▄▄▄               ██                                  
 ██▀▀▀▀▀▀               ▀▀      ██                         
 ██        ██▄███▄    ████    ███████   ▄████▄   ▀██  ██▀ 
 ███████   ██▀  ▀██     ██      ██     ██▄▄▄▄██    ████   
 ██        ██    ██     ██      ██     ██▀▀▀▀▀▀    ▄██▄   
 ██▄▄▄▄▄▄  ███▄▄██▀  ▄▄▄██▄▄▄   ██▄▄▄  ▀██▄▄▄▄█   ▄█▀▀█▄  
 ▀▀▀▀▀▀▀▀  ██ ▀▀▀    ▀▀▀▀▀▀▀▀    ▀▀▀▀    ▀▀▀▀▀   ▀▀▀  ▀▀▀ 
           ██                                               
`}

const subText = {
    type: "div",
    content: [
        { type: "span", content: "    v0.9              Made by Flubber     " },
        banana,
    ],
}

/**
 * Sets up base content required by the engine, along with some fun stuff.
 * @param {*} API
 * @returns Base content Pack
 */
const engineContentConstructor = (API) => {

    const description = {
        type: "div",
        content: [epiTextLogo,subText]
    }

    const room = [
        {
            id: "LoaderMenu",
            type: "menu",
            name: "Load Screen",
            description,
            script:`
                this.on("object_presented",async ([msg])=>{
                    await util.delay(800)
                    const logo = msg.content[0]
                    logo.set("className","animate__animated animate__pulse fg-primary")
                    
                })
            `
        },
    ]

    /**
     * Return an item given to an npc, this is default behaviour to prevent silliness
     
    const returnToPlayer = (npc, item) => {
        npc.remove(item)
        API.print(`"I'm not sure what to do with this" ${npc.name} says`)
        API.print(`"They hand you back your ${item.name}`)
        API.player().add(item)
    }
    */

    const command = commandConstructor(API)

    return {
        content:{room, command},
        id:"BASE",
        type: "game",
        version: 1,
        name: "Base",
        description: "Base content + A main menu",
        startRoom: "LoaderMenu",
        script: `
        const printMenu = () => {
            print({type:"div",className:"bold",content:'Available adventures:'})
            const allGames = getAvailableGames()
            if (allGames.length > 0)
                allGames.map((pack) => 
                    print(
                        {type:"button",className:"btn-solid theme-primary m-1",onClick:()=>engine.start(pack.id),content:pack.name }
                    )
                )
            else 
                print({type:"div",className:"fst-italic",content:"None yet.."})
            
            print("\\n")
            print( {type:"div",className:"bold",content:"Or if you're feeling a little more adventurous.."})
            print({type:"button",className:"btn-solid theme-secondary m-1",content:"Create a new game",onClick:()=>engine.new()})
            print({type:"button",className:"btn-solid theme-secondary m-1",content:"Load a game from a file",command:"gimp"})
            print("\\n")
            print( {type:"div",className:"bold",content:"Developer tools:"})
            print({type:"button",className:"btn-solid theme-danger m-1",content:"Reset engine",command:"reset"})
        }

        const clear = () => {
            API.clear()    
        }
        connect("LoaderMenu","object_viewed", ()=>window.setTimeout(printMenu,0) )
        `,
        
    }
}
export default engineContentConstructor
