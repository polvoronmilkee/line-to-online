import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import CustomerPage, { PageMessage, SectionTitle } from '../components/customer/CustomerPage.jsx'
import ShopCard from '../components/customer/ShopCard.jsx'
import { listStalls } from '../services/customerService.js'

// "See all stalls": every stall with its open/closed status.
export default function StallList() {
  const navigate = useNavigate()
  const [stalls, setStalls] = useState([])
  const [status, setStatus] = useState('loading')

  const load = useCallback(async () => {
    try {
      setStalls(await listStalls())
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const openCount = stalls.filter((s) => s.isOpen).length

  return (
    <CustomerPage active="home" back>
      <section className="mt-6 lg:mt-10">
        <SectionTitle>
          all stalls{status === 'ready' && stalls.length > 0 && ` • ${openCount} open now`}
        </SectionTitle>

        {status === 'loading' && <PageMessage>Loading stalls…</PageMessage>}
        {status === 'error' && (
          <PageMessage
            onRetry={() => {
              setStatus('loading')
              load()
            }}
          >
            We couldn&apos;t load the stalls. Check your connection.
          </PageMessage>
        )}
        {status === 'ready' && stalls.length === 0 && (
          <PageMessage>No stalls are open on Line to Online yet. Check back soon!</PageMessage>
        )}
        {status === 'ready' && stalls.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5">
            {stalls.map((shop) => (
              <ShopCard key={shop.id} shop={shop} onSelect={() => navigate(`/stall/${shop.id}`)} />
            ))}
          </div>
        )}
      </section>
    </CustomerPage>
  )
}
