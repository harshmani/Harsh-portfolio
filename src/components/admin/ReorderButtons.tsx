'use client'

import { ReactElement } from 'react'
import { Button, Space } from 'antd'
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons'

interface ReorderButtonsProps {
  index: number
  total: number
  onMoveUp: () => void
  onMoveDown: () => void
}

export default function ReorderButtons({
  index,
  total,
  onMoveUp,
  onMoveDown,
}: ReorderButtonsProps): ReactElement {
  return (
    <Space size={4}>
      <Button
        size="small"
        icon={<ArrowUpOutlined />}
        disabled={index === 0}
        onClick={onMoveUp}
        aria-label="Move up"
        title="Move up"
      />
      <Button
        size="small"
        icon={<ArrowDownOutlined />}
        disabled={index >= total - 1}
        onClick={onMoveDown}
        aria-label="Move down"
        title="Move down"
      />
    </Space>
  )
}
