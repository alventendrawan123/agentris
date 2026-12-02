import DateInput from './DateInput'

function DateRangeFilter({
  idPrefix,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <DateInput
        id={`${idPrefix}-start-date`}
        label="Dari"
        value={startDate}
        onChange={onStartDateChange}
      />
      <DateInput
        id={`${idPrefix}-end-date`}
        label="Sampai"
        value={endDate}
        onChange={onEndDateChange}
      />
    </div>
  )
}

export default DateRangeFilter
