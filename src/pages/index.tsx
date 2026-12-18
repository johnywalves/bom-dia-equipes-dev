import { useEffect, useState } from 'react'

import dynamic from 'next/dynamic'

import getMessage from 'themes'
import { recordHistory } from 'themes/history'

const Main = dynamic(() => import('components/Main'), { ssr: false })

export default function Home() {
  const [message] = useState(() => getMessage())

  useEffect(() => {
    recordHistory(message.id)
  }, [message.id])

  return <Main {...message} />
}
