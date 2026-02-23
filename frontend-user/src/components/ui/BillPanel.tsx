import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  List,
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { apiGet } from '../../services/http';
import type { IPaymentRecord } from '../../types';

export type BillMode = 'records' | 'overview';

interface BillPanelProps {
  onBack: () => void;
  mode: BillMode;
  onOpenOverview: () => void;
}

const PAGE_STEP = 20;

const parseAmount = (value: string): number => {
  const amount = Number(value);
  return Number.isNaN(amount) ? 0 : amount;
};

const parseDate = (value: string): Date => {
  const normalized = value.replace(' ', 'T');
  return new Date(normalized);
};

const ymLabel = (year: number, month: number): string => `${year}-${String(month).padStart(2, '0')}`;

const addMonth = (year: number, month: number, offset: number): { year: number; month: number } => {
  const dt = new Date(year, month - 1 + offset, 1);
  return { year: dt.getFullYear(), month: dt.getMonth() + 1 };
};

const isIncome = (item: IPaymentRecord): boolean => {
  const biz = item.bizType.toUpperCase();
  return biz.includes('INCOME') || biz.includes('RECEIVE') || biz.includes('SETTLE');
};

const BillPanel = ({ onBack, mode, onOpenOverview }: BillPanelProps) => {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number | undefined>(now.getMonth() + 1);
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  const flowQuery = useQuery({
    queryKey: ['app-bill-flows-all'],
    queryFn: async () => apiGet<IPaymentRecord[]>('/api/app/payments/flows'),
    staleTime: 20_000,
  });

  const flows = flowQuery.data ?? [];

  const yearOptions = useMemo(() => {
    const yearSet = new Set<number>();
    yearSet.add(now.getFullYear());
    flows.forEach((item) => {
      yearSet.add(parseDate(item.createTime).getFullYear());
    });
    return Array.from(yearSet)
      .sort((a, b) => b - a)
      .map((year) => ({ label: `${year}年`, value: year }));
  }, [flows, now]);

  useEffect(() => {
    if (yearOptions.length === 0) {
      return;
    }
    const exists = yearOptions.some((item) => item.value === selectedYear);
    if (!exists) {
      setSelectedYear(yearOptions[0].value);
      setSelectedMonth(undefined);
    }
  }, [selectedYear, yearOptions]);

  const filtered = useMemo(() => {
    const list = flows.filter((item) => {
      const dt = parseDate(item.createTime);
      if (dt.getFullYear() !== selectedYear) {
        return false;
      }
      if (selectedMonth && dt.getMonth() + 1 !== selectedMonth) {
        return false;
      }
      return true;
    });
    return list.sort((a, b) => String(b.createTime).localeCompare(String(a.createTime)));
  }, [flows, selectedMonth, selectedYear]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    filtered.forEach((item) => {
      const amount = parseAmount(item.amount);
      if (isIncome(item)) {
        income += amount;
      } else {
        expense += amount;
      }
    });
    const grossProfit = income - expense;
    const grossRate = income > 0 ? Math.max(0, Math.min(100, (grossProfit / income) * 100)) : 0;
    return { income, expense, grossProfit, grossRate };
  }, [filtered]);

  const trend = useMemo(() => {
    const anchorYear = selectedYear;
    const anchorMonth = selectedMonth ?? 12;
    const buckets = [-2, -1, 0].map((offset) => {
      const ym = addMonth(anchorYear, anchorMonth, offset);
      return {
        year: ym.year,
        month: ym.month,
        key: ymLabel(ym.year, ym.month),
        income: 0,
        expense: 0,
      };
    });

    flows.forEach((item) => {
      const dt = parseDate(item.createTime);
      const y = dt.getFullYear();
      const m = dt.getMonth() + 1;
      const match = buckets.find((bucket) => bucket.year === y && bucket.month === m);
      if (!match) {
        return;
      }
      const amount = parseAmount(item.amount);
      if (isIncome(item)) {
        match.income += amount;
      } else {
        match.expense += amount;
      }
    });

    const entries = buckets.map((item) => ({
      key: item.key,
      income: item.income,
      expense: item.expense,
      profit: item.income - item.expense,
    }));
    const max = entries.reduce((m, item) => Math.max(m, item.income, item.expense, Math.abs(item.profit)), 1);
    return { entries, max };
  }, [flows, selectedMonth, selectedYear]);

  return (
    <Space direction="vertical" size={14} style={{ width: '100%' }}>
      <Card className="bill-filter-card">
        <Space direction="vertical" size={10} style={{ width: '100%' }}>
          <div className="bill-filter-head">
            <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
              返回
            </Button>
            {mode === 'records' ? (
              <Button type="link" className="path-switch-link" onClick={onOpenOverview}>
                流水统计
              </Button>
            ) : null}
          </div>

          <Space size={10} wrap className="bill-time-filter">
            <Select
              value={selectedYear}
              options={yearOptions}
              onChange={(value) => {
                setSelectedYear(value);
                setVisibleCount(PAGE_STEP);
              }}
              style={{ minWidth: 120 }}
              placeholder="选择年份"
            />
            <Select
              allowClear
              value={selectedMonth}
              onChange={(value) => {
                setSelectedMonth(value);
                setVisibleCount(PAGE_STEP);
              }}
              options={Array.from({ length: 12 }, (_, idx) => ({ label: `${idx + 1}月`, value: idx + 1 }))}
              style={{ minWidth: 120 }}
              placeholder="全年（按年）"
            />
            <Typography.Text type="secondary">
              {selectedMonth ? `${selectedYear}年${selectedMonth}月` : `${selectedYear}年（全年）`}
            </Typography.Text>
          </Space>
        </Space>
      </Card>

      {mode === 'overview' ? (
        <>
          <Card title="流水统计" className="bill-stats-card">
            <Row gutter={[12, 12]}>
              <Col xs={24} md={8}>
                <Statistic title="收入" value={stats.income} precision={2} prefix="￥" />
              </Col>
              <Col xs={24} md={8}>
                <Statistic title="支出" value={stats.expense} precision={2} prefix="￥" />
              </Col>
              <Col xs={24} md={8}>
                <Statistic title="毛利" value={stats.grossProfit} precision={2} prefix="￥" />
              </Col>
            </Row>
            <div style={{ marginTop: 12 }}>
              <Typography.Text type="secondary">毛利率</Typography.Text>
              <Progress percent={Number(stats.grossRate.toFixed(1))} />
            </div>
          </Card>

          <Card title="近3个月收支毛利对比" className="bill-stats-card">
            {trend.entries.length === 0 ? (
              <Empty description="当前区间暂无收支数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <Space direction="vertical" size={10} style={{ width: '100%' }}>
                <Space size={14} className="bill-trend-legend" wrap>
                  <span className="bill-trend-legend-item">
                    <i className="bill-trend-dot income" />
                    <Typography.Text>收入</Typography.Text>
                  </span>
                  <span className="bill-trend-legend-item">
                    <i className="bill-trend-dot expense" />
                    <Typography.Text>支出</Typography.Text>
                  </span>
                  <span className="bill-trend-legend-item">
                    <i className="bill-trend-dot profit" />
                    <Typography.Text>毛利</Typography.Text>
                  </span>
                </Space>

                {trend.entries.map((item) => {
                  const incomePercent = (item.income / trend.max) * 100;
                  const expensePercent = (item.expense / trend.max) * 100;
                  const profitPercent = (Math.abs(item.profit) / trend.max) * 100;

                  return (
                    <div key={item.key} className="bill-trend-row">
                      <Typography.Text className="bill-trend-label">{item.key}</Typography.Text>
                      <div className="bill-trend-bars">
                        <div className="bill-trend-bar income" style={{ width: `${incomePercent}%` }} />
                        <div className="bill-trend-bar expense" style={{ width: `${expensePercent}%` }} />
                        <div
                          className={`bill-trend-bar ${item.profit >= 0 ? 'profit-plus' : 'profit-minus'}`}
                          style={{ width: `${profitPercent}%` }}
                        />
                      </div>
                      <div className="bill-trend-values">
                        <Typography.Text className="bill-trend-value income">收 ￥{item.income.toFixed(2)}</Typography.Text>
                        <Typography.Text className="bill-trend-value expense">支 ￥{item.expense.toFixed(2)}</Typography.Text>
                        <Typography.Text className={`bill-trend-value ${item.profit >= 0 ? 'profit-plus' : 'profit-minus'}`}>
                          利 ￥{item.profit.toFixed(2)}
                        </Typography.Text>
                      </div>
                    </div>
                  );
                })}
              </Space>
            )}
          </Card>
        </>
      ) : null}

      {mode === 'records' ? (
        <Card title="流水记录" className="bill-list-card">
          <div className="bill-mini-stats">
            <Tag color="green">收入 ￥{stats.income.toFixed(2)}</Tag>
            <Tag color="orange">支出 ￥{stats.expense.toFixed(2)}</Tag>
          </div>
          {flowQuery.isLoading ? <Typography.Text type="secondary">加载中...</Typography.Text> : null}
          {flowQuery.isError ? <Alert showIcon type="error" message="账单加载失败，请稍后重试。" /> : null}
          {!flowQuery.isLoading && !flowQuery.isError && filtered.length === 0 ? <Empty description="当前筛选下暂无账单" /> : null}
          {!flowQuery.isLoading && !flowQuery.isError && filtered.length > 0 ? (
            <div
              className="bill-list-scroll"
              onScroll={(event) => {
                const target = event.currentTarget;
                const remain = target.scrollHeight - target.scrollTop - target.clientHeight;
                if (remain > 20 || visibleCount >= filtered.length) {
                  return;
                }
                setVisibleCount((prev) => prev + PAGE_STEP);
              }}
            >
              <List
                className="market-task-list"
                dataSource={visible}
                renderItem={(item) => (
                  <List.Item className="market-task-item">
                    <Space direction="vertical" size={4} style={{ width: '100%' }}>
                      <Space wrap>
                        <Typography.Text strong>流水 #{item.id}</Typography.Text>
                        <Tag color={isIncome(item) ? 'green' : 'orange'}>{isIncome(item) ? '收入' : '支出'}</Tag>
                        <Tag>{item.paymentType}</Tag>
                        <Tag color="blue">{item.bizType}</Tag>
                      </Space>
                      <Space wrap>
                        <Typography.Text>订单 #{item.orderId}</Typography.Text>
                        <Typography.Text>金额 ￥{item.amount}</Typography.Text>
                        <Typography.Text type="secondary">{item.createTime}</Typography.Text>
                      </Space>
                    </Space>
                  </List.Item>
                )}
              />
              {visibleCount < filtered.length ? <Typography.Text type="secondary">上拉加载更多...</Typography.Text> : null}
            </div>
          ) : null}
        </Card>
      ) : null}
    </Space>
  );
};

export default BillPanel;
