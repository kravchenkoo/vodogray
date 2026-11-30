import { CallButton } from '@/components/CallButton'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { Page } from '@/payload-types'
import Table from '@/components/Table'
import { Banner } from '@/components/Banner'

type HomeBlock = Extract<Page['layout'][number], { blockType: 'home' }>

function MainPage({ block }: { block: HomeBlock }) {
  const { callUsButton, banner, tableDiscount, tableRegular, rules } = block
  return (
    <div className="flex flex-col gap-16">
      {callUsButton && <CallButton text={callUsButton.label} phone={callUsButton.url} />}
      {banner?.enabled && <Banner banner={banner} />}
      {tableDiscount && <Table type="tableDiscount" table={tableDiscount} />}
      {tableRegular && <Table type="tableRegular" table={tableRegular} />}
      {rules && <RichText className="gap-12 rulesText flex flex-col" data={rules} />}
    </div>
  )
}

export default MainPage
