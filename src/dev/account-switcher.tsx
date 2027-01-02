import { accountCookie, devAccounts, sam } from '../../shared/dev-accounts'
import ChoiceList from '../components/ui/choice-list'
import Variant from './variant'

const currentAccount = () =>
  devAccounts.find(({ id }) =>
    document.cookie.split('; ').includes(`${accountCookie}=${id}`),
  ) ?? sam

// loads the whole app again, so nothing of the last account stays behind
const switchTo = (id: string) => {
  document.cookie = `${accountCookie}=${id}; path=/`
  window.location.assign('/')
}

export default function AccountSwitcher() {
  return (
    <Variant name="Use the app as">
      <ChoiceList
        label="Use the app as"
        value={currentAccount().id}
        onValueChange={switchTo}
        options={devAccounts.map(({ id, name, email }) => ({
          value: id,
          label: name,
          note: email,
        }))}
      />
    </Variant>
  )
}
