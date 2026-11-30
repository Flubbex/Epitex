/**
 * Main access point for all user-input commands.
 * Injection function — returns the API surface bound to the given engine.
 */
const apiConstructor = (engine) => {
    const util = engine.util

    /**
     * Get current game
     */
    const game = () => engine.game

    /**
     * Find an object by name in either the room or the player's inventory
     */
    const find = (name) => {
        return room().get("any", name) || player().get("any", name)
    }

    /**
     * Handle a command
     */
    const handle = (input, silent = false) => {
        return engine.handle(input, silent)
    }

    /**
     * Print some text
     */
    const print = (...message) => {
        return engine.ui.print(message)
    }

    /**
     * Clear the buffer
     */
    const clear = () => {
        engine.ui.clear()
    }

    /**
     * Create an object
     */
    const create = (state) => {
        return engine.game.create(state)
    }

    /**
     * Return the player
     */
    const player = () => {
        return game().player
    }

    /**
     * Get any object in the world by its id
     */
    const get = (id) => {
        return game().get(id)
    }

    /**
     * Find rooms by filter
     */
    const filterRoom = (filter) => {
        return engine.game.room.filter(filter)
    }

    /**
     * Map a room
     */
    const mapRoom = (mapper) => {
        return engine.game.room.map(mapper)
    }

    /**
     * Find a room
     */
    const findRoom = (filter) => {
        return engine.game.room.find(filter)
    }

    /**
     * Override a room
     */
    const overrideRoom = (newRoom) => {
        engine.game.room = newRoom
    }

    /**
     * Get the current room the player is in
     */
    const room = () => {
        return get(player().room)
    }

    /**
     * Reset the engine
     */
    const reset = () => {
        return engine.reset()
    }

    /**
     * Put something in a container
     */
    const place = (item, _target = null) => {
        const target = get(_target) || room()
        target.add(item)
    }

    /**
     * Remove something from a container
     */
    const remove = (item, _target) => {
        const target = get(_target) || room()
        target.remove(item)
    }

    /**
     * Return the current text in the notepad
     */
    const notepad = () => {
        return engine.ui.notepad
    }

    /**
     * Set the current text in the notepad
     */
    const setNotepad = (v) => {
        engine.ui.set("notepad",v)
    }

    /**
     * Set the input prompt
     */
    const inputPrompt = (prompt) => {
        engine.action.request = prompt
    }

    /**
     * Get or set a questflag, pass no argument to get all of them
     */
    const questFlag = (name, value) => {
        if (value === undefined)
            return name
                ? engine.game.player.quest[name] || null
                : engine.game.player.quest
        else engine.game.player.quest[name] = value
    }

    /**
     * Fight an enemy
     */
    const fight = (being) => {
        return engine.combat.fight(being)
    }

    /**
     * Return the current battle
     */
    const getBattle = () => {
        return engine.game.battle
    }

    /**
     * Set the current battle
     */
    const setBattle = (battle) => {
        engine.game.battle = battle
    }

    /**
     * Patch in a bunch of rooms
     */
    const patch = (jsonString) => {
        let data = null
        console.log(jsonString)
        try {
            data = JSON.parse(jsonString)
        } catch (e) {
            console.warn(e)
            return "Malformed JSON string"
        }

        const room = engine.store.patch(data)

        return `Patched in ${room.length} rooms, don't forget to dig an exit to #${room[0].id} somewhere`
    }

    /**
     * Return the key if the player has a key that targets the id
     */
    const playerGetKey = (id) => {
        const allKey = player().get("key")
        if (allKey === null) return false

        if (!Array.isArray(allKey)) {
            if (allKey.target !== id) return false
            else return allKey
        }
        const correctKey = allKey.find((e) => e && e.target === id)

        if (!correctKey) return false

        return correctKey
    }

    /**
     * Generate a raw save state
     */
    const generateSave = () => {
        return engine.game.save()
    }

    /**
     * Perform a save
     */
    const save = (custom) => {
        if (custom)
            engine.storage.save(custom)
        else 
            return engine.save()
    }

    /**
     * Start a file download
     */
    const createDownload = (data, type, filename) => {
        const a = document.createElement("a")
        const file = new Blob([data], { type: type })

        if (window.navigator.msSaveOrOpenBlob)
            // IE10+
            window.navigator.msSaveOrOpenBlob(file, filename)
        else {
            // Others
            var url = URL.createObjectURL(file)
            a.href = url
            a.download = filename
            document.body.appendChild(a)
            a.click()
            setTimeout(() => {
                document.body.removeChild(a)
                window.URL.revokeObjectURL(url)
            }, 0)
        }
    }

    /**
     * Start a file upload
     */

    const createUpload = () => {
        const promise = window.showOpenFilePicker({
            types: [
                {
                    description: "JSON file",
                    accept: {
                        "application/json": [".json"],
                    },
                },
            ],
            excludeAcceptAllOption: true,
            multiple: false,
        })
        return promise
    }

    /**
     * Return available games, returning only active ones if
     */
    const getAvailableGames = () => {
        const allGame = engine.storage.stored.game
        const gameKey = Object.keys(allGame)
        return gameKey.filter((key) => key.endsWith("_SAVE") ).map((activeKey) => allGame[activeKey] )
    }

    /**
     * Create a new pack
     */
    const createPack = (
        name = "New Pack",
        description = "This is an entirely new pack",
        startRoom = "init_room"
    ) => {
        const info = {
                name,
                description,
                startRoom,
            },
            room = [
                {
                    id: "init_room",
                    type: "room",
                    name: "New Room",
                    description: "Exciting!",
                },
            ]
        return { info, room }
    }

    /**
     * Load a game
     */
    const loadGamePack = (name) => {
        console.log(`%Loading pack ${pack.info.name}`, "color:purple")
        engine.ui.clear()
        engine.start(name)
    }

    /**
     * Import a game pack
     */
    const importPack = (pack) => {
        console.log(`%cImporting pack ${pack.name}`, "color:orange")
        const success = engine.storage.import(pack)
        if (success)
            engine.start(pack.id)
        else
            return {type:"div",className:"fg-danger",content:"Something went wrong while importing this pack"}
    }

    /**
     * Drop back to the main menu (Unload any pack)
     */
    const quit = () => {
        engine.start()
    }

    /**
     * Start a pack
     */
    const start = (name) => {
        engine.start(name)
    }

    /**
     * Play a song
     */
    const playMusic = (videoId, startSeconds = 0, visible = true) => {
        return new Promise((resolve) => {
            engine.ui.set("music",{
                videoId,
                startSeconds,
                visible,
                callBack: resolve,
            })
        })
    }

    /**
     * Stop playing music
     */
    const stopMusic = () => {
        return engine.ui.set("music",{ videoId: null, callBack: null, startSeconds: 0, visible:true })
    }

    /**
     * Run a script
     */

    const runObjectScript = (object) => {
        engine.game.script.runObjectScript(object)
    }

    /**
     * Export to content pack
     */
    const exportPack = (filename = "export", download=true) => {
        const pack = game().save()
        
        delete pack.battle 
        delete pack.player 
        delete pack.new 

        if (download)
            createDownload(
                JSON.stringify(pack, null, 2),
                "application/json",
                filename
            )

        return pack
    }

    /**
     * Connect a call to an event on an object
     * prevents hooking up the same event multiple times
     */
    const connect = (objectOrId, event, call) => {
        let target
        if (typeof objectOrId === "string") target = get(objectOrId)
        else target = objectOrId

        if (!target)
            throw new Error(
                "API.connect called with invalid object or id:",
                objectOrId
            )

        target.off(event, call)
        target.on(event, call)
    }

    /**
     * Connect a call to an event on an object once
     * prevents hooking up the same event multiple times
     */
    const connectOnce = (objectOrId, event, call) => {
        let target
        if (typeof objectOrId === "string") target = get(objectOrId)
        else target = objectOrId

        if (!target)
            throw new Error(
                "API.connect called with invalid object or id:",
                objectOrId
            )

        target.off(event, call)
        target.once(event, call)
    }

    /**
     * Delete an object from the game
     */
    const del = (item) => {
        console.log("DD",item)
        if (item.room)
            get(item.room).remove(item)
        delete engine.game.byId[item.id]
    }

    /**
     * Create a snapshot
     */
    const createSnapshot = (slot=1) =>{
        engine.storage.saveSnapshot(engine.game,slot)
        return `Saved snapshot #${slot}`
    }

    
    /**
     * Load a snapshot
     */
    const loadSnapshot = (slot=1) =>{
        const snappedState = engine.storage.getSnapshot(engine.game.id,slot)

        engine.start(engine.game.storedGame.info.name, snappedState)
        return `Loaded state from snapshot #${slot}`
    }

    /**
     * Create a command
     */
    const createCommand = (command,call) => {
        game().action.command[command] = call 
        return game().action.command[command]
    }

    /**
     * Run the action selected in the UI
     */

    const act = (target) => {
        return engine.handle(`${engine.ui.action} ${target || ""}`)
    }
    return {
        util,
        act,
        createSnapshot,
        loadSnapshot,
        game,
        handle,
        print,
        clear,
        create,
        player,
        get,
        filterRoom,
        mapRoom,
        findRoom,
        overrideRoom,
        room,
        reset,
        place,
        remove,
        notepad,
        setNotepad,
        inputPrompt,
        questFlag,
        fight,
        getBattle,
        setBattle,
        patch,
        playerGetKey,
        createDownload,
        createUpload,
        generateSave,
        getAvailableGames,
        loadGamePack,
        createPack,
        quit,
        playMusic,
        stopMusic,
        exportPack,
        runObjectScript,
        connect,
        connectOnce,
        importPack,
        start,
        save,
        find,
        del,
        createCommand
    }
}

export default apiConstructor
