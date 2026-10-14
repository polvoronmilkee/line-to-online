import VendorPage from '../../components/vendor/VendorPage.jsx'

// Stand-in for vendor pages that haven't been designed yet.
export default function ComingSoon({ title }) {
  return (
    <VendorPage title={title}>
      <p className="rounded-2xl border-[1.5px] border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
        This page is coming soon.
      </p>
    </VendorPage>
  )
}
