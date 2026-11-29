import { useEffect } from "react"

const themeList = [
    {   name:"Pink",
        content:`
        :root {
        --bs-radius-5: 0.5rem;
        --bs-spacer: 1rem;
        --bs-primary-base: var(--bs-purple-500);
        --bs-primary-bg: var(--bs-primary-base);
        --bs-primary-bg-subtle: light-dark(var(--bs-purple-100), var(--bs-purple-900));
        --bs-primary-fg: light-dark(var(--bs-purple-600), var(--bs-purple-400));
        --bs-primary-border: light-dark(var(--bs-purple-300), var(--bs-purple-600));
        }
        `
    },
    {   name:"Red",
        content:`
        :root {
        --bs-radius-5: 0.5rem;
        --bs-spacer: 1rem;
        --bs-primary-base: var(--bs-pink-500);
        --bs-primary-bg: var(--bs-primary-base);
        --bs-primary-bg-subtle: light-dark(var(--bs-pink-100), var(--bs-pink-900));
        --bs-primary-fg: light-dark(var(--bs-pink-600), var(--bs-pink-400));
        --bs-primary-border: light-dark(var(--bs-pink-300), var(--bs-pink-600))
        }
        `
    }
    ,{   name:"Orange",
        content:`
        :root {
        --bs-radius-5: 0.5rem;
        --bs-spacer: 1rem;
        --bs-primary-base: var(--bs-orange-500);
        --bs-primary-bg: var(--bs-primary-base);
        --bs-primary-bg-subtle: light-dark(var(--bs-orange-100), var(--bs-orange-900));
        --bs-primary-fg: light-dark(var(--bs-orange-600), var(--bs-orange-400));
        --bs-primary-border: light-dark(var(--bs-orange-300), var(--bs-orange-600));
        }
        `
    },
    {   name:"Green",
        content:`
        :root {
        --bs-radius-5: 0.5rem;
        --bs-spacer: 1rem;
        --bs-primary-base: var(--bs-green-500);
        --bs-primary-bg: var(--bs-primary-base);
        --bs-primary-bg-subtle: light-dark(var(--bs-green-100), var(--bs-green-900));
        --bs-primary-fg: light-dark(var(--bs-green-600), var(--bs-green-400));
        --bs-primary-border: light-dark(var(--bs-green-300), var(--bs-green-600));
        }
        `
    }
]

const Settings = () => {
    var themeEl = null 

    const onThemeChanged = (event) => {
        const themeName = event.target.value
        const theme = themeList.find((e) => e.name === themeName)
        themeEl.innerHTML = theme ? theme.content : ""    
    }
    useEffect( ()=> {
        themeEl = document.getElementById("theme")
    }    
    )

    return (
        <div
            className="container bg-dark fg-light"
            style={{ height: "75vh" }}
        >
            <div className="row">
                <div className="col d-flex">
                    <span className="w-25">Theme:</span>
                    <span>
                        <select onChange={onThemeChanged}>
                            <option>Default</option>
                            {themeList.map((theme) => <option key={theme.name}>{theme.name}</option>)}
                        </select>
                    </span>
                </div>
            </div>
        </div>
    )
}
export default Settings
