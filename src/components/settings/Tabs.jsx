import Choice from '../Choice.jsx'

/* The pages where people change how the agent works. They are not needed every day, so the menu has one entry for all of them. */
const pages = [['settings', 'General', '/settings'], ['categories', 'Categories', '/categories'], ['rules', 'Rules', '/rules'], ['activity', 'Activity', '/activity']]

export default function Tabs({ at }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pt-5 sm:mx-0 sm:px-0 lg:pt-6">
      <Choice label="Settings" options={pages} value={at} ground="bg-well" className="w-full max-w-[30rem] min-w-max !text-[13px] max-[350px]:!text-[12px] [&_a]:!px-1 sm:[&_a]:!px-2.5" />
    </div>
  )
}
