import React, { useEffect, useState } from 'react'

const SafeImage = ({ src, fallbackSrc, alt, onError, ...props }) => {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc)

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc)
  }, [src, fallbackSrc])

  return (
    <img
      {...props}
      src={currentSrc || fallbackSrc}
      alt={alt}
      onError={(event) => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc)
        }

        if (onError) {
          onError(event)
        }
      }}
    />
  )
}

export default SafeImage