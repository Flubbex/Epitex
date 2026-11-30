const spacer = (name, len = 20) => " ".repeat(len - name.length)

const colors = ["pink","cyan","green","yellow","turquoise","salmon","lightblue","violet","purple","snow","orange"]

const associated = {}

let id = 0 

window.dbg = (source, ...v) => {
    if (!associated[source]) {
        associated[source] = colors[id++] || "white"
    } 

    const color = associated[source] || "white"
    console.log("%c"+source+spacer(source)+v,"color:"+color )
}

window.nuke = () => (localStorage["savedGame"] = null)

window.onerror = (error) => {
    const errorDiv = document.createElement("div")
    errorDiv.innerHTML = JSON.stringify(error,null,2)
    document.body.prepend(errorDiv)
}