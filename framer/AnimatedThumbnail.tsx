import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType } from "framer"

const EASE = "cubic-bezier(0.16,1,0.3,1)"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function AnimatedThumbnail(props) {
    const { background, screens, stagger, distance, radius } = props
    const ref = useRef(null)
    const [on, setOn] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (!el) return
        const io = new IntersectionObserver(
            ([entry]) => setOn(entry.isIntersecting),
            { threshold: 0.15 }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [])

    const layer = (src) => ({
        position: "absolute",
        inset: 0,
        backgroundImage: src ? `url("${src}")` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
    })

    return (
        <div
            ref={ref}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                borderRadius: radius,
            }}
        >
            <div style={layer(background?.src ?? background)} />
            {(screens || []).map((s, j) => {
                const src = s?.src ?? s
                const dl = 0.1 + j * stagger
                return (
                    <div
                        key={j}
                        aria-hidden
                        style={{
                            ...layer(src),
                            opacity: on ? 1 : 0,
                            transform: on
                                ? "translate3d(0,0,0) scale(1)"
                                : `translate3d(0,${distance}px,0) scale(0.94)`,
                            filter: on
                                ? "drop-shadow(0px 14px 22px rgba(0,0,0,0.22))"
                                : "drop-shadow(0px 4px 8px rgba(0,0,0,0))",
                            transition: `opacity 0.9s ${EASE} ${dl}s, transform 1.4s ${EASE} ${dl}s, filter 1s ${EASE} ${dl}s`,
                            willChange: "transform, opacity, filter",
                        }}
                    />
                )
            })}
        </div>
    )
}

AnimatedThumbnail.defaultProps = {
    screens: [],
    stagger: 0.13,
    distance: 38,
    radius: 18,
}

addPropertyControls(AnimatedThumbnail, {
    background: { type: ControlType.ResponsiveImage, title: "Background" },
    screens: {
        type: ControlType.Array,
        title: "Screens",
        control: { type: ControlType.ResponsiveImage },
    },
    stagger: { type: ControlType.Number, title: "Stagger", min: 0, max: 0.5, step: 0.01, unit: "s" },
    distance: { type: ControlType.Number, title: "Rise", min: 0, max: 120, unit: "px" },
    radius: { type: ControlType.Number, title: "Radius", min: 0, max: 48, unit: "px" },
})
