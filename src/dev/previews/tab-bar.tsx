import TabBar, { TabLinks } from '../../components/layouts/tab-bar'
import Variant from '../variant'

export default function TabBarPreview() {
  return (
    <>
      {[
        ['Groups', '/'],
        ['Activity', '/activity'],
        ['Reports', '/reports'],
        ['Below Groups', '/groups/maple-court'],
      ].map(([name, path]) => (
        <Variant key={path} name={name}>
          <div className="-mx-4">
            <TabLinks path={path} />
          </div>
        </Variant>
      ))}
      <Variant name="Live, from this page's path">
        <div className="-mx-4">
          <TabBar />
        </div>
      </Variant>
    </>
  )
}
