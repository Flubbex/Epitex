const commandConstructor = (API) => {
    const clear = (...args) => {
        API.clear()
        if (!args.includes("silent")) API.print("Output cleared")
    }
    clear.short = "Clear the output buffer"

    const echo = (...args) => {
        return args.join(" ")
    }
    echo.short = "Print the given text back"

    const put = (item, sub, target) => {
        if (!item || !sub || !target) return "What do you want to put in where?"

        const ply = API.player()
        const plyRoom = API.room()

        let itemSource = "player"
        let plyItem = ply.get("any", item)

        if (!plyItem) {
            itemSource = "room"
            plyItem = plyRoom.get("any", item)
        }

        let plyTarget = ply.get("any", target)

        if (!plyTarget) {
            plyTarget = plyRoom.get("any", target)
        }

        if (!plyItem) return "What do you want to put into something else?"
        if (plyItem.length)
            return [
                "The item you want to put into something else is ambigious, did you mean any of these?",
            ].concat(plyItem.map((i) => i.name))

        if (!plyTarget)
            return "Where do you want to put the " + plyItem.name + "?"
        if (plyTarget.length)
            return [
                "The item you want to put something in is ambigious, did you mean any of these?",
            ].concat(plyTarget.map((i) => i.name))

        if (!plyTarget.content)
            return "You can't put something into a " + plyTarget.name

        plyTarget.add(plyItem)

        if (itemSource === "player") ply.remove(plyItem)
        else plyRoom.remove(plyItem)

        return "Put the " + plyItem.name + " into the " + plyTarget.name
    }
    put.short = "Put an item into a container"

    const give = (item, sub, target) => {
        return put(item, sub, target)
    }
    give.short = "Give an item to a target (alias for put)"

    const doCrawl = (room, area, map = {}) => {
        let exitSet = room.get("exit")
        if (!exitSet) return map
        if (!exitSet.length) exitSet = [exitSet]

        map[room.id] = exitSet.map((exit) => [exit.name, exit.target])

        exitSet.forEach((exit) => {
            const nextRoom = API.get(exit.target)
            if (nextRoom && nextRoom.area === area && !map[nextRoom.id])
                doCrawl(nextRoom, area, map)
        })

        return map
    }

    const map = () => {
        const curRoom = API.room()
        const map = doCrawl(curRoom, curRoom.area)

        const placed = {}
        const cells = {}
        let minX = Infinity,
            maxX = -Infinity
        let minY = Infinity,
            maxY = -Infinity

        const mark = (x, y, id) => {
            cells[`${x},${y}`] = id // store the room id
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (y < minY) minY = y
            if (y > maxY) maxY = y
        }

        const placeRoom = (id, x, y) => {
            if (placed[id]) return
            placed[id] = { x, y }
            mark(x, y, id)

            const exits = map[id] || []
            exits.forEach(([dir, targetId]) => {
                if (placed[targetId]) return

                let nx = x
                let ny = y
                switch (dir) {
                    case "North":
                        ny -= 1
                        break
                    case "South":
                        ny += 1
                        break
                    case "West":
                        nx -= 1
                        break
                    case "East":
                        nx += 1
                        break
                    case "Northeast":
                        nx += 1
                        ny -= 1
                        break
                    case "Northwest":
                        nx -= 1
                        ny -= 1
                        break
                    case "Southeast":
                        nx += 1
                        ny += 1
                        break
                    case "Southwest":
                        nx -= 1
                        ny += 1
                        break
                    default:
                        return
                }
                placeRoom(targetId, nx, ny)
            })
        }

        placeRoom(curRoom.id, 0, 0)

        if (minX === Infinity) {
            API.print("No rooms to map.")
            return
        }

        const pad = 1
        minX -= pad
        maxX += pad
        minY -= pad
        maxY += pad

        const lines = []
        for (let y = minY + 1; y <= maxY; y++) {
            let row = ""
            for (let x = minX; x <= maxX; x++) {
                const id = cells[`${x},${y}`]
                if (!id) {
                    row += "▮"
                } else if (id === curRoom.id) {
                    // current room — different color
                    row += "⋆"
                } else {
                    row += "▯"
                }
            }
            lines.push(row)
        }

        const output = lines.map((content) => ({ type: "div", content }))
        return output
    }
    map.short = "Show a simple map of the current area"

    const quit = () => {
        API.quit()
    }
    quit.short = "Quit the current game"

    const playmusic = (videoId, startSeconds = 0,_visible = "true") => {
        if (!videoId) return "Play what?"
        
        const visible = _visible !== "false"

        API.playMusic(videoId, startSeconds, visible, () => {
            API.print("Playing!")
        })
        return "Loading music.."
    }
    playmusic.short = "Play a YouTube video by ID"

    const stopmusic = () => {
        API.stopMusic()
        return "Stopped music"
    }
    stopmusic.short = "Stop playing any music, period"
    const use = (targetName) => {
        if (!targetName) return "Use what?"
        const curRoom = API.room()

        const roomItem = curRoom.get("any", targetName)

        if (roomItem) {
            roomItem.use()
            return `You use the ${roomItem.name}`
        }

        const player = API.player()
        const playerItem = player.get("any", targetName)

        if (playerItem) {
            playerItem.use()
            return `You use your ${playerItem.name}`
        }

        return "Can't find that"
    }
    use.short = "Use an item in the room or inventory"

    const help = (command) => {
        if (command) {
            return [
                {type:"span",className:"bold",content:command},
                {type:"span",content:command.help || "No help defined"}
            ]
        }
        const comSet = API.game().action.command
        const list = Object.keys(comSet)

        return list.sort().map( (commandName) => (`${commandName} - ${comSet[commandName]?.short || "No short help defined"}`) )
    }
    help.short = "List all commands available"


    const act = (target) => {
        API.act(target)
    }

    act.short = "Use the currently selected action on a target"

    return {
        clear,
        echo,
        put,
        give,
        map,
        quit,
        playmusic,
        stopmusic,
        use,
        help,
        act,
    }
}

export default commandConstructor
