import Emitter from "../class/emitter"

class Message extends Emitter {
    id = crypto.getRandomValues(new Uint8Array(8))
    constructor(props){
        super()
        for (const prop in props)
            this[prop] = props[prop]
    }

    set(prop,value){
        this[prop] = value
        this.emit("updated",this,prop,value)
    }

}
export default class PrinterModule extends Emitter {
    normalizeToMessages(value) {
        if (value == null) return []

        if (typeof value === "string") {
            // Preserve newlines as separate messages if desired, or keep as one
            // Uncomment the split if you want old string.split('\n') behavior
            // return value.split('\n').filter(Boolean).map(line => ({ type: 'span', content: line }))
            return [{ type: "div", content: value }]
        }

        if (Array.isArray(value)) {
            return value.flatMap((item) => this.normalizeToMessages(item))
        }

        if (typeof value === "object" && value.type) {
            // Already a message descriptor
            return [value]
        }

        // Fallback for unexpected objects
        return [{ type: "div", content: String(value) }]
    }

    createMessage(msg){
        if (Array.isArray(msg.content))
            msg.content = msg.content.map((m) => this.createMessage(m) )

        return new Message(msg)
    }
    print(content) {
        let messages = this.normalizeToMessages(content)
                           .map( (m) => this.createMessage(m) )
        if (messages.length === 0) return null

        this.emit("printed", messages)

        return messages
    }

    text(content, className) {
        return { type: "div", content, className }
    }

    div(content, className) {
        return { type: "div", content, className }
    }

    h(content, level = 4, addClassName = "bold") {
        return { type: "div", content, className: `h${level} ` + addClassName }
    }

    bold(content) {
        return { type: "div", content, className: "bold" }
    }

    button(
        content,
        command,
        className = "btn-solid m-1"
    ) {
        return { type: "button", content, command, className }
    }

    br() {
        return { type: "br" }
    }

    group(content, className, type = "div") {
        return { type, content, className }
    }

    buttonList(items, commandFn, className) {
        return items.map((item) =>
            this.button(
                typeof item === "string" ? item : item.name,
                typeof commandFn === "function" ? commandFn(item) : commandFn,
                className
            )
        )
    }

    section(title, children, titleClass = "bold mt-2 mb-1") {
        return {
            type: "div",
            content: [
                this.div(title, titleClass),
                ...(Array.isArray(children) ? children : [children]),
            ],
        }
    }

    presentContent(object) {
        let exitList = []
        let itemList = []
        let beingList = []

        object.content.map((obj) => {
            switch (obj.type) {
                case "item":
                case "key":
                case "container":
                    itemList.push(this.button(obj.name, `act ${obj.name}`))
                    break
                case "being":
                case "npc":
                case "mobile":
                    beingList.push(this.button(obj.name, `act ${obj.name}`))
                    break
                case "exit":
                    const lockedName = obj.locked
                        ? `${obj.name} (locked)`
                        : obj.name
                    exitList.push(this.button(lockedName, `go ${obj.name}`))
                    break
                case "spawner":
                case "player":
                    break
                default:
                    console.warn(
                        obj.name,
                        "contains an invalid item:",
                        obj.name
                    )
                    break
            }
            return null
        })

        itemList = itemList.sort((a, b) => String(a.content).localeCompare(String(b.content)))
        exitList = exitList.sort((a, b) => String(a.content).localeCompare(String(b.content)))
        beingList = beingList.sort((a, b) => String(a.content).localeCompare(String(b.content)))
        return { exitList, itemList, beingList }
    }

    present(object) {
        const name =
            typeof object.name === "string"
                ? this.bold(object.name)
                : object.name

        const description =
            typeof object.description === "string"
                ? this.text(object.description)
                : object.description

        switch (object.type) {
            case "menu":
                return this.print(description)
            case "room":
                const { itemList, beingList, exitList } = this.presentContent(object)
                return this.print(
                    [
                        this.h(object.name, 4,"fg-primary"),
                        description,
                        itemList.length
                            ? this.section("Items here:", itemList)
                            : null,
                        beingList.length
                            ? this.section("Beings here:", beingList)
                            : null,
                        this.section("Available Exits:", exitList),
                    ].filter((e) => e)
                )
            default:
                return this.print([name, description])
        }
    }
}
