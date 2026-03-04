import type { IColumn } from '@/components/Table/typing';
import {
	Button,
	Card,
	Form,
	Input,
	InputNumber,
	Select,
	Space,
	Table,
	Tag,
	Tabs,
	Typography,
	message,
} from 'antd';
import React, { useEffect, useMemo, useState } from 'react';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;

type TKnowledgeBlock = {
	id: string;
	name: string;
};

type TSubject = {
	id: string;
	code: string;
	name: string;
	credits: number;
};

type TDifficulty = 'easy' | 'medium' | 'hard' | 'veryHard';

const difficultyLabel: Record<TDifficulty, string> = {
	easy: 'Dễ',
	medium: 'Trung bình',
	hard: 'Khó',
	veryHard: 'Rất khó',
};

const difficultyColor: Record<TDifficulty, string> = {
	easy: 'green',
	medium: 'blue',
	hard: 'orange',
	veryHard: 'red',
};

type TQuestion = {
	id: string;
	code: string;
	subjectId: string;
	blockId: string;
	content: string;
	difficulty: TDifficulty;
};

type TExamRule = {
	id: string;
	blockId: string | null;
	difficulty: TDifficulty;
	quantity: number;
};

type TExamTemplate = {
	id: string;
	name: string;
	subjectId: string;
	rules: TExamRule[];
};

type TExam = {
	id: string;
	name: string;
	subjectId: string;
	rules: TExamRule[];
	questionIds: string[];
	createdAt: string;
};

const storageKeys = {
	blocks: 'bai2_blocks',
	subjects: 'bai2_subjects',
	questions: 'bai2_questions',
	templates: 'bai2_exam_templates',
	exams: 'bai2_exams',
};

const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
	if (typeof window === 'undefined') return defaultValue;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return defaultValue;
		return JSON.parse(raw) as T;
	} catch {
		return defaultValue;
	}
};

const saveToStorage = (key: string, value: unknown) => {
	if (typeof window === 'undefined') return;
	localStorage.setItem(key, JSON.stringify(value));
};

const randomId = () => Math.random().toString(36).substring(2, 9);

const Bai2NganHangCauHoi: React.FC = () => {
	const [blocks, setBlocks] = useState<TKnowledgeBlock[]>([]);
	const [subjects, setSubjects] = useState<TSubject[]>([]);
	const [questions, setQuestions] = useState<TQuestion[]>([]);
	const [templates, setTemplates] = useState<TExamTemplate[]>([]);
	const [exams, setExams] = useState<TExam[]>([]);

	const [filterSubjectId, setFilterSubjectId] = useState<string | undefined>();
	const [filterBlockId, setFilterBlockId] = useState<string | undefined>();
	const [filterDifficulty, setFilterDifficulty] = useState<TDifficulty | undefined>();

	const [currentRules, setCurrentRules] = useState<TExamRule[]>([]);

	const [formBlock] = Form.useForm();
	const [formSubject] = Form.useForm();
	const [formQuestion] = Form.useForm();
	const [formRule] = Form.useForm();
	const [formExamMeta] = Form.useForm();

	// Load dữ liệu từ localStorage
	useEffect(() => {
		setBlocks(loadFromStorage<TKnowledgeBlock[]>(storageKeys.blocks, []));
		setSubjects(loadFromStorage<TSubject[]>(storageKeys.subjects, []));
		setQuestions(loadFromStorage<TQuestion[]>(storageKeys.questions, []));
		setTemplates(loadFromStorage<TExamTemplate[]>(storageKeys.templates, []));
		setExams(loadFromStorage<TExam[]>(storageKeys.exams, []));
	}, []);

	// Lưu lại khi thay đổi
	useEffect(() => {
		saveToStorage(storageKeys.blocks, blocks);
	}, [blocks]);

	useEffect(() => {
		saveToStorage(storageKeys.subjects, subjects);
	}, [subjects]);

	useEffect(() => {
		saveToStorage(storageKeys.questions, questions);
	}, [questions]);

	useEffect(() => {
		saveToStorage(storageKeys.templates, templates);
	}, [templates]);

	useEffect(() => {
		saveToStorage(storageKeys.exams, exams);
	}, [exams]);

	const subjectMap = useMemo(
		() =>
			subjects.reduce<Record<string, TSubject>>((acc, s) => {
				acc[s.id] = s;
				return acc;
			}, {}),
		[subjects],
	);

	const blockMap = useMemo(
		() =>
			blocks.reduce<Record<string, TKnowledgeBlock>>((acc, b) => {
				acc[b.id] = b;
				return acc;
			}, {}),
		[blocks],
	);

	const filteredQuestions = useMemo(() => {
		return questions.filter((q) => {
			if (filterSubjectId && q.subjectId !== filterSubjectId) return false;
			if (filterBlockId && q.blockId !== filterBlockId) return false;
			if (filterDifficulty && q.difficulty !== filterDifficulty) return false;
			return true;
		});
	}, [questions, filterSubjectId, filterBlockId, filterDifficulty]);

	// Khối kiến thức
	const blockColumns: IColumn<TKnowledgeBlock>[] = [
		{
			title: 'Tên khối kiến thức',
			dataIndex: 'name',
			width: 250,
		},
		{
			title: 'Thao tác',
			width: 120,
			render: (record) => (
				<Button
					danger
					onClick={() => {
						setBlocks(blocks.filter((b) => b.id !== record.id));
					}}
				>
					Xóa
				</Button>
			),
		},
	];

	// Môn học
	const subjectColumns: IColumn<TSubject>[] = [
		{
			title: 'Mã môn',
			dataIndex: 'code',
			width: 120,
		},
		{
			title: 'Tên môn',
			dataIndex: 'name',
			width: 220,
		},
		{
			title: 'Số tín chỉ',
			dataIndex: 'credits',
			width: 100,
		},
		{
			title: 'Thao tác',
			width: 120,
			render: (record) => (
				<Button
					danger
					onClick={() => {
						setSubjects(subjects.filter((s) => s.id !== record.id));
					}}
				>
					Xóa
				</Button>
			),
		},
	];

	// Câu hỏi
	const questionColumns: IColumn<TQuestion>[] = [
		{
			title: 'Mã câu hỏi',
			dataIndex: 'code',
			width: 120,
		},
		{
			title: 'Môn học',
			dataIndex: 'subjectId',
			width: 180,
			render: (subjectId: string) => subjectMap[subjectId]?.name || 'N/A',
		},
		{
			title: 'Khối kiến thức',
			dataIndex: 'blockId',
			width: 180,
			render: (blockId: string) => blockMap[blockId]?.name || 'N/A',
		},
		{
			title: 'Mức độ',
			dataIndex: 'difficulty',
			width: 120,
			render: (value: TDifficulty) => (
				<Tag color={difficultyColor[value]}>{difficultyLabel[value]}</Tag>
			),
		},
		{
			title: 'Nội dung câu hỏi',
			dataIndex: 'content',
			width: 400,
		},
		{
			title: 'Thao tác',
			width: 120,
			render: (record) => (
				<Button
					danger
					onClick={() => {
						setQuestions(questions.filter((q) => q.id !== record.id));
					}}
				>
					Xóa
				</Button>
			),
		},
	];

	// Cấu trúc đề thi
	const ruleColumns: IColumn<TExamRule>[] = [
		{
			title: 'Khối kiến thức',
			dataIndex: 'blockId',
			width: 180,
			render: (blockId: string | null) =>
				blockId ? blockMap[blockId]?.name || 'N/A' : 'Tất cả khối kiến thức',
		},
		{
			title: 'Mức độ',
			dataIndex: 'difficulty',
			width: 120,
			render: (value: TDifficulty) => (
				<Tag color={difficultyColor[value]}>{difficultyLabel[value]}</Tag>
			),
		},
		{
			title: 'Số câu',
			dataIndex: 'quantity',
			width: 100,
		},
		{
			title: 'Thao tác',
			width: 120,
			render: (record) => (
				<Button
					danger
					onClick={() => {
						setCurrentRules(currentRules.filter((r) => r.id !== record.id));
					}}
				>
					Xóa
				</Button>
			),
		},
	];

	const examColumns: IColumn<TExam>[] = [
		{
			title: 'Tên đề thi',
			dataIndex: 'name',
			width: 220,
		},
		{
			title: 'Môn học',
			dataIndex: 'subjectId',
			width: 200,
			render: (subjectId: string) => subjectMap[subjectId]?.name || 'N/A',
		},
		{
			title: 'Số câu',
			dataIndex: 'questionIds',
			width: 100,
			render: (ids: string[]) => ids.length,
		},
		{
			title: 'Ngày tạo',
			dataIndex: 'createdAt',
			width: 160,
		},
	];

	const onAddBlock = async () => {
		try {
			const values = await formBlock.validateFields();
			const newBlock: TKnowledgeBlock = {
				id: randomId(),
				name: values.name,
			};
			setBlocks([...blocks, newBlock]);
			formBlock.resetFields();
		} catch {
			// ignore
		}
	};

	const onAddSubject = async () => {
		try {
			const values = await formSubject.validateFields();
			const newSubject: TSubject = {
				id: randomId(),
				code: values.code,
				name: values.name,
				credits: values.credits,
			};
			setSubjects([...subjects, newSubject]);
			formSubject.resetFields();
		} catch {
			// ignore
		}
	};

	const onAddQuestion = async () => {
		if (!subjects.length || !blocks.length) {
			message.warning('Hãy thêm ít nhất 1 môn học và 1 khối kiến thức trước.');
			return;
		}
		try {
			const values = await formQuestion.validateFields();
			const newQuestion: TQuestion = {
				id: randomId(),
				code: values.code,
				subjectId: values.subjectId,
				blockId: values.blockId,
				content: values.content,
				difficulty: values.difficulty,
			};
			setQuestions([...questions, newQuestion]);
			formQuestion.resetFields();
		} catch {
			// ignore
		}
	};

	const onAddRule = async () => {
		if (!subjects.length) {
			message.warning('Hãy thêm ít nhất 1 môn học trước.');
			return;
		}
		try {
			const values = await formRule.validateFields();
			const newRule: TExamRule = {
				id: randomId(),
				blockId: values.blockId || null,
				difficulty: values.difficulty,
				quantity: values.quantity,
			};
			setCurrentRules([...currentRules, newRule]);
			formRule.resetFields();
		} catch {
			// ignore
		}
	};

	const onSaveTemplate = async () => {
		try {
			const meta = await formExamMeta.validateFields();
			if (!currentRules.length) {
				message.warning('Hãy thêm ít nhất 1 dòng cấu trúc.');
				return;
			}
			const newTemplate: TExamTemplate = {
				id: randomId(),
				name: meta.name,
				subjectId: meta.subjectId,
				rules: currentRules,
			};
			setTemplates([...templates, newTemplate]);
			message.success('Đã lưu cấu trúc đề thi.');
		} catch {
			// ignore
		}
	};

	const applyTemplate = (template: TExamTemplate) => {
		formExamMeta.setFieldsValue({
			name: template.name,
			subjectId: template.subjectId,
		});
		setCurrentRules(template.rules);
	};

	const pickRandom = <T,>(arr: T[], count: number): T[] => {
		const clone = [...arr];
		for (let i = clone.length - 1; i > 0; i -= 1) {
			const j = Math.floor(Math.random() * (i + 1));
			[clone[i], clone[j]] = [clone[j], clone[i]];
		}
		return clone.slice(0, count);
	};

	const onGenerateExam = async () => {
		try {
			const meta = await formExamMeta.validateFields();
			if (!currentRules.length) {
				message.warning('Hãy thêm ít nhất 1 dòng cấu trúc.');
				return;
			}

			const subjectId: string = meta.subjectId;
			const allForSubject = questions.filter((q) => q.subjectId === subjectId);

			const selectedIds: string[] = [];

			for (const rule of currentRules) {
				const pool = allForSubject.filter((q) => {
					if (selectedIds.includes(q.id)) return false;
					if (q.difficulty !== rule.difficulty) return false;
					if (rule.blockId && q.blockId !== rule.blockId) return false;
					return true;
				});

				if (pool.length < rule.quantity) {
					const blockName = rule.blockId
						? blockMap[rule.blockId]?.name || 'khối kiến thức không xác định'
						: 'tất cả khối kiến thức';
					message.error(
						`Không đủ câu hỏi cho mức độ "${difficultyLabel[rule.difficulty]}" - ${blockName}.`,
					);
					return;
				}

				const picked = pickRandom(pool, rule.quantity);
				selectedIds.push(...picked.map((p) => p.id));
			}

			const examName: string = meta.examName || meta.name || `Đề thi ${new Date().toLocaleString()}`;

			const newExam: TExam = {
				id: randomId(),
				name: examName,
				subjectId,
				rules: currentRules,
				questionIds: selectedIds,
				createdAt: new Date().toLocaleString(),
			};

			setExams([newExam, ...exams]);
			message.success('Đã tạo và lưu đề thi.');
		} catch {
			// ignore
		}
	};

	const renderQuestionContent = (exam: TExam) => {
		const qs = exam.questionIds
			.map((id) => questions.find((q) => q.id === id))
			.filter(Boolean) as TQuestion[];

		return (
			<div style={{ padding: 16 }}>
				<Title level={5}>Danh sách câu hỏi</Title>
				{qs.map((q, index) => (
					<div key={q.id} style={{ marginBottom: 12 }}>
						<Text strong>
							Câu {index + 1} ({difficultyLabel[q.difficulty]} -{' '}
							{blockMap[q.blockId]?.name || 'N/A'})
						</Text>
						<br />
						<Text>{q.content}</Text>
					</div>
				))}
			</div>
		);
	};

	return (
		<Card>
			<Space direction='vertical' style={{ width: '100%' }} size='large'>
				<div style={{ textAlign: 'center' }}>
					<Title level={3}>Bài 2 - Ngân hàng câu hỏi & Đề thi</Title>
					<Text type='secondary'>
						Quản lý khối kiến thức, môn học, ngân hàng câu hỏi tự luận và tạo đề thi tự động theo cấu trúc.
					</Text>
				</div>

				<Tabs defaultActiveKey='blocks'>
					<TabPane tab='1. Khối kiến thức' key='blocks'>
						<Space direction='vertical' style={{ width: '100%' }} size='middle'>
							<Form
								form={formBlock}
								layout='inline'
								onFinish={onAddBlock}
								style={{ marginBottom: 16 }}
							>
								<Form.Item
									label='Tên khối kiến thức'
									name='name'
									rules={[{ required: true, message: 'Nhập tên khối kiến thức' }]}
								>
									<Input placeholder='VD: Tổng quan, Chuyên sâu,...' style={{ width: 320 }} />
								</Form.Item>
								<Form.Item>
									<Button type='primary' onClick={onAddBlock}>
										Thêm khối
									</Button>
								</Form.Item>
							</Form>

							<Table<TKnowledgeBlock>
								rowKey='id'
								dataSource={blocks}
								columns={blockColumns}
								pagination={{ pageSize: 10 }}
							/>
						</Space>
					</TabPane>

					<TabPane tab='2. Môn học' key='subjects'>
						<Space direction='vertical' style={{ width: '100%' }} size='middle'>
							<Form
								form={formSubject}
								layout='inline'
								onFinish={onAddSubject}
								style={{ marginBottom: 16 }}
							>
								<Form.Item
									label='Mã môn'
									name='code'
									rules={[{ required: true, message: 'Nhập mã môn' }]}
								>
									<Input placeholder='VD: CTDL-GT' style={{ width: 140 }} />
								</Form.Item>
								<Form.Item
									label='Tên môn'
									name='name'
									rules={[{ required: true, message: 'Nhập tên môn' }]}
								>
									<Input placeholder='Cấu trúc dữ liệu & Giải thuật' style={{ width: 260 }} />
								</Form.Item>
								<Form.Item
									label='Số tín chỉ'
									name='credits'
									rules={[{ required: true, message: 'Nhập số tín chỉ' }]}
								>
									<InputNumber min={1} max={10} style={{ width: 100 }} />
								</Form.Item>
								<Form.Item>
									<Button type='primary' onClick={onAddSubject}>
										Thêm môn
									</Button>
								</Form.Item>
							</Form>

							<Table<TSubject>
								rowKey='id'
								dataSource={subjects}
								columns={subjectColumns}
								pagination={{ pageSize: 10 }}
							/>
						</Space>
					</TabPane>

					<TabPane tab='3. Ngân hàng câu hỏi' key='questions'>
						<Space direction='vertical' style={{ width: '100%' }} size='middle'>
							<Form
								form={formQuestion}
								layout='vertical'
								onFinish={onAddQuestion}
								style={{ marginBottom: 16 }}
							>
								<Space style={{ width: '100%' }} wrap>
									<Form.Item
										label='Mã câu hỏi'
										name='code'
										rules={[{ required: true, message: 'Nhập mã câu hỏi' }]}
									>
										<Input placeholder='VD: C1, C2,...' style={{ width: 120 }} />
									</Form.Item>
									<Form.Item
										label='Môn học'
										name='subjectId'
										rules={[{ required: true, message: 'Chọn môn học' }]}
									>
										<Select
											placeholder='Chọn môn học'
											style={{ width: 220 }}
											options={subjects.map((s) => ({
												label: `${s.code} - ${s.name}`,
												value: s.id,
											}))}
										/>
									</Form.Item>
									<Form.Item
										label='Khối kiến thức'
										name='blockId'
										rules={[{ required: true, message: 'Chọn khối kiến thức' }]}
									>
										<Select
											placeholder='Chọn khối kiến thức'
											style={{ width: 220 }}
											options={blocks.map((b) => ({
												label: b.name,
												value: b.id,
											}))}
										/>
									</Form.Item>
									<Form.Item
										label='Mức độ'
										name='difficulty'
										rules={[{ required: true, message: 'Chọn mức độ' }]}
									>
										<Select
											placeholder='Chọn mức độ'
											style={{ width: 160 }}
											options={[
												{ label: 'Dễ', value: 'easy' },
												{ label: 'Trung bình', value: 'medium' },
												{ label: 'Khó', value: 'hard' },
												{ label: 'Rất khó', value: 'veryHard' },
											]}
										/>
									</Form.Item>
								</Space>
								<Form.Item
									label='Nội dung câu hỏi'
									name='content'
									rules={[{ required: true, message: 'Nhập nội dung câu hỏi' }]}
								>
									<TextArea rows={3} placeholder='Nhập nội dung câu hỏi tự luận...' />
								</Form.Item>
								<Form.Item>
									<Button type='primary' onClick={onAddQuestion}>
										Thêm câu hỏi
									</Button>
								</Form.Item>
							</Form>

							<Card size='small' title='Tìm kiếm / lọc câu hỏi'>
								<Space wrap>
									<Select
										allowClear
										placeholder='Lọc theo môn học'
										style={{ width: 220 }}
										value={filterSubjectId}
										onChange={(v) => setFilterSubjectId(v)}
										options={subjects.map((s) => ({
											label: `${s.code} - ${s.name}`,
											value: s.id,
										}))}
									/>
									<Select
										allowClear
										placeholder='Lọc theo khối kiến thức'
										style={{ width: 220 }}
										value={filterBlockId}
										onChange={(v) => setFilterBlockId(v)}
										options={blocks.map((b) => ({
											label: b.name,
											value: b.id,
										}))}
									/>
									<Select
										allowClear
										placeholder='Lọc theo mức độ'
										style={{ width: 160 }}
										value={filterDifficulty}
										onChange={(v) => setFilterDifficulty(v)}
										options={[
											{ label: 'Dễ', value: 'easy' },
											{ label: 'Trung bình', value: 'medium' },
											{ label: 'Khó', value: 'hard' },
											{ label: 'Rất khó', value: 'veryHard' },
										]}
									/>
								</Space>
							</Card>

							<Table<TQuestion>
								rowKey='id'
								dataSource={filteredQuestions}
								columns={questionColumns}
								pagination={{ pageSize: 10 }}
							/>
						</Space>
					</TabPane>

					<TabPane tab='4. Đề thi' key='exams'>
						<Space direction='vertical' style={{ width: '100%' }} size='middle'>
							<Card size='small' title='Thông tin chung & cấu trúc đề thi'>
								<Form form={formExamMeta} layout='vertical'>
									<Space style={{ width: '100%' }} wrap>
										<Form.Item
											label='Tên cấu trúc đề'
											name='name'
											rules={[{ required: true, message: 'Nhập tên cấu trúc đề' }]}
										>
											<Input placeholder='VD: Đề giữa kỳ - CTDL' style={{ width: 260 }} />
										</Form.Item>
										<Form.Item
											label='Môn học'
											name='subjectId'
											rules={[{ required: true, message: 'Chọn môn học cho đề thi' }]}
										>
											<Select
												placeholder='Chọn môn học'
												style={{ width: 260 }}
												options={subjects.map((s) => ({
													label: `${s.code} - ${s.name}`,
													value: s.id,
												}))}
											/>
										</Form.Item>
										<Form.Item label='Tên đề thi (tùy chọn)' name='examName'>
											<Input placeholder='VD: Đề số 1, Đề A,...' style={{ width: 260 }} />
										</Form.Item>
									</Space>
								</Form>

								<Space
									direction='vertical'
									style={{ width: '100%', marginTop: 16 }}
									size='middle'
								>
									<Form form={formRule} layout='inline' onFinish={onAddRule}>
										<Form.Item label='Khối kiến thức' name='blockId'>
											<Select
												allowClear
												placeholder='Tất cả khối kiến thức'
												style={{ width: 220 }}
												options={blocks.map((b) => ({
													label: b.name,
													value: b.id,
												}))}
											/>
										</Form.Item>
										<Form.Item
											label='Mức độ'
											name='difficulty'
											rules={[{ required: true, message: 'Chọn mức độ' }]}
										>
											<Select
												placeholder='Chọn mức độ'
												style={{ width: 160 }}
												options={[
													{ label: 'Dễ', value: 'easy' },
													{ label: 'Trung bình', value: 'medium' },
													{ label: 'Khó', value: 'hard' },
													{ label: 'Rất khó', value: 'veryHard' },
												]}
											/>
										</Form.Item>
										<Form.Item
											label='Số câu'
											name='quantity'
											rules={[{ required: true, message: 'Nhập số câu' }]}
										>
											<InputNumber min={1} max={100} style={{ width: 100 }} />
										</Form.Item>
										<Form.Item>
											<Button type='primary' onClick={onAddRule}>
												Thêm dòng cấu trúc
											</Button>
										</Form.Item>
									</Form>

									<Table<TExamRule>
										rowKey='id'
										dataSource={currentRules}
										columns={ruleColumns}
										pagination={false}
										style={{ marginBottom: 16 }}
									/>

									<Space>
										<Button type='default' onClick={onSaveTemplate}>
											Lưu cấu trúc đề thi
										</Button>
										<Button type='primary' onClick={onGenerateExam}>
											Tạo & lưu đề thi
										</Button>
									</Space>
								</Space>
							</Card>

							<Card size='small' title='Cấu trúc đề thi đã lưu'>
								<Table<TExamTemplate>
									rowKey='id'
									dataSource={templates}
									columns={[
										{
											title: 'Tên cấu trúc',
											dataIndex: 'name',
											width: 260,
										},
										{
											title: 'Môn học',
											dataIndex: 'subjectId',
											width: 220,
											render: (subjectId: string) =>
												subjectMap[subjectId]?.name || 'N/A',
										},
										{
											title: 'Số dòng cấu trúc',
											dataIndex: 'rules',
											width: 140,
											render: (rules: TExamRule[]) => rules.length,
										},
										{
											title: 'Thao tác',
											width: 140,
											render: (record) => (
												<Space>
													<Button size='small' onClick={() => applyTemplate(record)}>
														Dùng cấu trúc
													</Button>
													<Button
														size='small'
														danger
														onClick={() =>
															setTemplates(templates.filter((t) => t.id !== record.id))
														}
													>
														Xóa
													</Button>
												</Space>
											),
										},
									]}
									pagination={{ pageSize: 5 }}
								/>
							</Card>

							<Card size='small' title='Đề thi đã tạo & lưu'>
								<Table<TExam>
									rowKey='id'
									dataSource={exams}
									columns={examColumns}
									pagination={{ pageSize: 5 }}
									expandable={{
										expandedRowRender: (record) => renderQuestionContent(record),
									}}
								/>
							</Card>
						</Space>
					</TabPane>
				</Tabs>
			</Space>
		</Card>
	);
};

export default Bai2NganHangCauHoi;

