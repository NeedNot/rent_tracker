import Message from './message'

type SaveErrorProps = {
  // what didn't happen, like "This group wasn’t created"
  title: string
}

export default function SaveError({ title }: SaveErrorProps) {
  return (
    <Message tone="alert" title={title}>
      {navigator.onLine
        ? 'Something went wrong on our side. What you filled in is still here.'
        : 'You’re offline. What you filled in is still here.'}
    </Message>
  )
}
