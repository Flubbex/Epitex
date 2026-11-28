import { useEffect, useRef, useState } from "react"

const componentMap = {
    span: "span",
    div: "div",
    p: "p",
    h1: "h1",
    h2: "h2",
    h3: "h3",
    h4: "h4",
    strong: "strong",
    em: "em",
    br: "br",
    button: "button",
    ul: "ul",
    li: "li",
    img: "img",
    // add more as needed
}

export function MessageRenderer({ message, onCommand }) {
    if (!message) return null
    if (typeof message === "string") return <>{message}</>

    const [{
        type = "div",
        className,
        content,
        command,
        style,
        set,
        _events,
        onClick = null,
        ...rest
    },setMessage] = useState(message)

    const updateMessage = (msg,prop,value)=> setMessage({...message, ...{[prop]:value} })

    useEffect( () =>{
        message.on("updated",updateMessage)
        return () => message.off("updated",updateMessage)
    }
    ,[message])

    const Tag = componentMap[type] || "span"

    const children = Array.isArray(content)
        ? content.map((c, i) => (
              <MessageRenderer key={i} message={c} onCommand={onCommand} />
          ))
        : content

    const props = {
        className:"message animate__animated animate__fadeIn "+(className?className:""),
        style,
        ...rest,
        onClick: command ? () => onCommand(command) : onClick,
    }

    // Self-closing tags
    if (type === "br") return <Tag {...props} />

    return <Tag {...props}>{children}</Tag>
}

const ScrollingView = ({ ui }) => {
    const [output, setOutput] = useState(ui.output)
    const [locked, setLocked] = useState(true)

    const scrollEndRef = useRef(null)
    const scrollViewRef = useRef(null)

    const handleOutput = (v) => {
        setOutput(v)
    }

    useEffect(() => {
        ui.on("updated_output", handleOutput)

        return () => {
            ui.off("updated_output", handleOutput)
        }
    }, [ui])

    useEffect(() => {
        if (locked) scrollEndRef.current.scrollIntoView({ behavior: "instant" })
    }, [output, locked])

    const isVisible = (ele, container) => {
        const { bottom, height, top } = ele.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()
        return top <= containerRect.top
            ? containerRect.top - top <= height
            : bottom - containerRect.bottom <= height
    }
    const onScroll = () => {
        const isLocked = isVisible(scrollEndRef.current, scrollViewRef.current)
        setLocked(isLocked)
    }

    return (
        <div
            className={"col " + (locked ? "locked" : "unlocked")}
            id="scrollview"
            ref={scrollViewRef}
            onScroll={(ev) => onScroll(ev)}
        >
            {output.map((msg, i) => (
                    <MessageRenderer
                        message={msg}
                        onCommand={(cmd) => ui.handle(cmd, true)}
                        key={i}
                    />
            ))}

            <div
                id="scrollend"
                style={{ color: "rgba(0,0,0,0)" }}
                ref={scrollEndRef}
            >
                You're not supposed to see this
            </div>
        </div>
    )
}
export default ScrollingView
