import { useEffect, useState, useRef } from "react"

const Player = ({ videoId, startSeconds = 0, visible, callBack }) => {
    const containerRef = useRef(null)
    const playerRef = useRef(null)

    useEffect(() => {
        if (!window.YT || !window.YT.Player) return

        playerRef.current = new YT.Player(containerRef.current, {
            videoId,
            playerVars: {
                autoplay: 1,
                start: Math.floor(startSeconds), // seconds
                controls: 0,
                disablekb: 1,
                modestbranding: 1,
            },
            events: {
                onReady: (e) => {
                    // extra safety if autoplay is blocked
                    e.target.seekTo(startSeconds, true)
                    e.target.playVideo()
                    callBack()
                },
            },
        })

        return () => {
            playerRef.current?.destroy()
            playerRef.current = null
        }
    }, [videoId, startSeconds, callBack])

    return <div className={"w-100 h-100 "+(visible ? "d-block" : "d-none")} ref={containerRef} />
}
const MusicPlayer = ({ ui }) => {
    const [music, setMusic] = useState(ui.music)

    const applyMusic = (v) => {
        setMusic(v)
    }
    useEffect(() => {
        ui.on("updated_music", applyMusic)
        return () => {
            ui.off("updated_music", applyMusic)
        }
    }, [ui])

    return (
        <div className="position-fixed" style={{"width":"100vw",height:"80vh",opacity:"25%"}}>
            {music.videoId && (
                <Player
                    videoId={music.videoId}
                    startSeconds={music.startSeconds}
                    callBack={music.callBack}
                    visible={music.visible}
                />
            )}
        </div>
    )
}

export default MusicPlayer
