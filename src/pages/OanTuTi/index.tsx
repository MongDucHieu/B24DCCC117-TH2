import type { IColumn } from '@/components/Table/typing';
import { Button, Card, Space, Table, Tag, Typography } from 'antd';
import React, { useMemo, useState } from 'react';

type TChoice = 'rock' | 'paper' | 'scissors';

type TResult = 'win' | 'lose' | 'draw';

type TRound = {
	key: number;
	playerChoice: TChoice;
	computerChoice: TChoice;
	result: TResult;
	time: string;
};

const { Title, Text } = Typography;

const choiceLabel: Record<TChoice, string> = {
	rock: 'Búa',
	paper: 'Bao',
	scissors: 'Kéo',
};

const resultLabel: Record<TResult, string> = {
	win: 'Thắng',
	lose: 'Thua',
	draw: 'Hòa',
};

const resultColor: Record<TResult, string> = {
	win: 'green',
	lose: 'red',
	draw: 'default',
};

const getRandomChoice = (): TChoice => {
	const values: TChoice[] = ['rock', 'paper', 'scissors'];
	const index = Math.floor(Math.random() * values.length);
	return values[index];
};

const getResult = (player: TChoice, computer: TChoice): TResult => {
	if (player === computer) return 'draw';

	if (
		(player === 'rock' && computer === 'scissors') ||
		(player === 'scissors' && computer === 'paper') ||
		(player === 'paper' && computer === 'rock')
	) {
		return 'win';
	}

	return 'lose';
};

const OanTuTi: React.FC = () => {
	const [rounds, setRounds] = useState<TRound[]>([]);
	const [lastRound, setLastRound] = useState<TRound | null>(null);

	const onPlay = (choice: TChoice) => {
		const computerChoice = getRandomChoice();
		const result = getResult(choice, computerChoice);

		const round: TRound = {
			key: rounds.length + 1,
			playerChoice: choice,
			computerChoice,
			result,
			time: new Date().toLocaleTimeString(),
		};

		const newRounds = [round, ...rounds];
		setRounds(newRounds);
		setLastRound(round);
	};

	const onReset = () => {
		setRounds([]);
		setLastRound(null);
	};

	const columns: IColumn<TRound>[] = useMemo(
		() => [
			{
				title: 'Ván',
				dataIndex: 'key',
				width: 80,
			},
			{
				title: 'Người chơi',
				dataIndex: 'playerChoice',
				width: 120,
				render: (value: TChoice) => choiceLabel[value],
			},
			{
				title: 'Máy',
				dataIndex: 'computerChoice',
				width: 120,
				render: (value: TChoice) => choiceLabel[value],
			},
			{
				title: 'Kết quả',
				dataIndex: 'result',
				width: 120,
				render: (value: TResult) => (
					<Tag color={resultColor[value]}>{resultLabel[value]}</Tag>
				),
			},
			{
				title: 'Thời gian',
				dataIndex: 'time',
				width: 140,
			},
		],
		[],
	);

	return (
		<Card>
			<Space direction='vertical' style={{ width: '100%' }} size='large'>
				<div style={{ textAlign: 'center' }}>
					<Title level={3} style={{ marginBottom: 8 }}>
						Trò chơi Oẳn Tù Tì
					</Title>
					<Text type='secondary'>
						Chọn Kéo / Búa / Bao. Máy tính sẽ chọn ngẫu nhiên và hiển thị kết quả cùng lịch sử các ván đấu.
					</Text>
				</div>

				<Space
					direction='vertical'
					style={{
						width: '100%',
						alignItems: 'center',
					}}
					size='middle'
				>
					<Space>
						<Button type='primary' onClick={() => onPlay('scissors')}>
							Kéo
						</Button>
						<Button type='primary' onClick={() => onPlay('rock')}>
							Búa
						</Button>
						<Button type='primary' onClick={() => onPlay('paper')}>
							Bao
						</Button>
						<Button danger onClick={onReset}>
							Xóa lịch sử
						</Button>
					</Space>

					{lastRound && (
						<div style={{ textAlign: 'center' }}>
							<Text strong>Ván gần nhất: </Text>
							<Text>
								Bạn chọn <b>{choiceLabel[lastRound.playerChoice]}</b>, máy chọn{' '}
								<b>{choiceLabel[lastRound.computerChoice]}</b> →{' '}
								<Tag color={resultColor[lastRound.result]}>
									{resultLabel[lastRound.result]}
								</Tag>
							</Text>
						</div>
					)}
				</Space>

				<Table<TRound>
					rowKey='key'
					dataSource={rounds}
					columns={columns}
					pagination={{ pageSize: 20 }}
				/>
			</Space>
		</Card>
	);
};

export default OanTuTi;

