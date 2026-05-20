// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import {
  ActionIcon,
  Anchor,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Loader,
  Paper,
  SimpleGrid,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { calculateAgeString, getDisplayString, getReferenceString } from '@medplum/core';
import type { Patient, Practitioner } from '@medplum/fhirtypes';
import { useMedplum, useMedplumProfile } from '@medplum/react';
import {
  IconActivity,
  IconBell,
  IconCalendar,
  IconCalendarPlus,
  IconCheck,
  IconClipboardList,
  IconClock,
  IconCurrencyRupee,
  IconDeviceDesktop,
  IconDotsVertical,
  IconHeartbeat,
  IconPlus,
  IconSearch,
  IconSparkles,
  IconStethoscope,
  IconUserPlus,
  IconUsers,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import type { JSX, ReactNode } from 'react';
import { useNavigate } from 'react-router';

type Appointment = {
  time: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  type: 'Video' | 'Walk-in';
  reason: string;
  status: 'Upcoming' | 'Completed';
  cta: 'start' | 'details';
};

const APPOINTMENTS: Appointment[] = [
  { time: '10:00 AM', name: 'Ramesh Kumar', age: 32, gender: 'Male', type: 'Video', reason: 'Stress, Insomnia', status: 'Upcoming', cta: 'start' },
  { time: '10:30 AM', name: 'Sita Devi', age: 28, gender: 'Female', type: 'Walk-in', reason: 'PCOS', status: 'Upcoming', cta: 'details' },
  { time: '11:00 AM', name: 'Aman Verma', age: 35, gender: 'Male', type: 'Video', reason: 'Low Energy', status: 'Upcoming', cta: 'start' },
  { time: '11:30 AM', name: 'Neha Gupta', age: 30, gender: 'Female', type: 'Walk-in', reason: 'Thyroid', status: 'Upcoming', cta: 'details' },
  { time: '12:00 PM', name: 'Vikram Singh', age: 40, gender: 'Male', type: 'Video', reason: 'Joint Pain', status: 'Upcoming', cta: 'start' },
];

const FOLLOW_UPS = [
  { name: 'Pooja Sharma', date: '16 May 2024', when: 'Tomorrow' },
  { name: 'Manoj Verma', date: '18 May 2024', when: 'In 2 days' },
  { name: 'Kavita Rani', date: '20 May 2024', when: 'In 4 days' },
];

const AI_INSIGHTS = [
  'High stress cases are increasing this month',
  'Focus on follow ups to improve treatment outcome',
  'Suggest Yoga & Meditation for 65% of patients',
];

const SCHEDULE = [
  { time: '02:00 PM – 04:00 PM', label: 'Video Consultations', detail: '4 Appointments' },
  { time: '04:00 PM – 06:00 PM', label: 'In Clinic Consultations', detail: '5 Appointments' },
];

export function DashboardPage(): JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const profile = useMedplumProfile() as Practitioner | undefined;
  const [totalPatients, setTotalPatients] = useState<number | null>(null);
  const [recentPatients, setRecentPatients] = useState<Patient[] | null>(null);

  useEffect(() => {
    medplum
      .search('Patient', { _count: '1', _summary: 'count' })
      .then((b) => setTotalPatients(b.total ?? 0))
      .catch(() => setTotalPatients(0));

    medplum
      .searchResources('Patient', { _count: '3', _sort: '-_lastUpdated' })
      .then((rs) => setRecentPatients(rs))
      .catch(() => setRecentPatients([]));
  }, [medplum]);

  const greetingName = profile ? getDisplayString(profile) : 'Doctor';

  return (
    <Box bg="gray.0" mih="100vh" p="lg">
      <Stack gap="lg">
        <TopBar name={greetingName} />

        <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 5 }} spacing="md">
          <StatCard
            icon={<IconCalendar size={22} />}
            iconColor="ayurveda.0"
            iconStroke="ayurveda.8"
            value="18"
            label="Today's Appointments"
            footer={<Text size="xs" c="ayurveda.7">7 Completed</Text>}
          />
          <StatCard
            icon={<IconUsers size={22} />}
            iconColor="ayurveda.0"
            iconStroke="ayurveda.8"
            value={totalPatients === null ? <Loader size="xs" /> : totalPatients.toLocaleString()}
            label="Total Patients"
            footer={<Text size="xs" c="ayurveda.7">+12 this month</Text>}
          />
          <StatCard
            icon={<IconClipboardList size={22} />}
            iconColor="orange.0"
            iconStroke="orange.7"
            value="6"
            label="Pending Follow Ups"
            footer={
              <Anchor size="xs" c="ayurveda.8" component="button" onClick={() => undefined}>
                View all ›
              </Anchor>
            }
          />
          <StatCard
            icon={<IconCurrencyRupee size={22} />}
            iconColor="ayurveda.0"
            iconStroke="ayurveda.8"
            value="₹12,500"
            label="Today's Revenue"
            footer={<Text size="xs" c="ayurveda.7">₹3,45,000 this month</Text>}
          />
          <StatCard
            icon={<IconActivity size={22} />}
            iconColor="blue.0"
            iconStroke="blue.7"
            value="82%"
            label="Treatment Success"
            footer={<Text size="xs" c="ayurveda.7">This month</Text>}
          />
        </SimpleGrid>

        <Grid gutter="md">
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <Stack gap="md">
              <AppointmentsCard appointments={APPOINTMENTS} />
              <Grid gutter="md">
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <RecentPatientsCard
                    patients={recentPatients}
                    onClick={(p) => navigate(`/${getReferenceString(p)}`)}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <AiInsightsCard />
                </Grid.Col>
              </Grid>
            </Stack>
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 4 }}>
            <Stack gap="md">
              <QuickActionsCard onNewPatient={() => navigate('/Patient/intake')} />
              <FollowUpRemindersCard />
              <TodayScheduleCard />
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
    </Box>
  );
}

function TopBar({ name }: { name: string }): JSX.Element {
  return (
    <Group justify="space-between" wrap="nowrap" align="flex-start">
      <Box>
        <Group gap="xs" align="center">
          <Title order={2} fw={600}>
            Namaste, {name}
          </Title>
          <Text size="xl">👋</Text>
        </Group>
        <Text c="dimmed" size="sm" mt={2}>
          Here's what's happening in your clinic today.
        </Text>
      </Box>
      <Group gap="md" wrap="nowrap">
        <Paper withBorder px="md" py={8} radius="md" w={320}>
          <Group gap="xs" wrap="nowrap">
            <IconSearch size={16} color="var(--mantine-color-gray-5)" />
            <Text size="sm" c="dimmed">
              Search patients...
            </Text>
          </Group>
        </Paper>
        <ActionIcon variant="subtle" size="lg" color="gray" radius="xl" aria-label="Notifications">
          <IconBell size={20} />
          <Badge
            size="xs"
            color="red"
            variant="filled"
            circle
            style={{ position: 'absolute', top: 2, right: 2, pointerEvents: 'none' }}
          >
            8
          </Badge>
        </ActionIcon>
      </Group>
    </Group>
  );
}

function StatCard(props: {
  icon: ReactNode;
  iconColor: string;
  iconStroke: string;
  value: ReactNode;
  label: string;
  footer: ReactNode;
}): JSX.Element {
  return (
    <Card withBorder radius="lg" padding="md" bg="white">
      <Group wrap="nowrap" align="flex-start" gap="md">
        <ThemeIcon size={44} radius="md" variant="light" color={props.iconStroke.split('.')[0]}>
          {props.icon}
        </ThemeIcon>
        <Stack gap={2} style={{ flex: 1 }}>
          <Text fw={700} size="xl" lh={1.2}>
            {props.value}
          </Text>
          <Text size="sm" c="dimmed">
            {props.label}
          </Text>
          <Box mt={4}>{props.footer}</Box>
        </Stack>
      </Group>
    </Card>
  );
}

function AppointmentsCard({ appointments }: { appointments: Appointment[] }): JSX.Element {
  return (
    <Card withBorder radius="lg" padding="lg" bg="white">
      <Group justify="space-between" mb="md">
        <Group gap="xs">
          <IconCalendar size={18} color="var(--mantine-color-ayurveda-7)" />
          <Text fw={600}>Today's Appointments</Text>
        </Group>
        <Anchor size="sm" c="ayurveda.8">
          View Calendar ›
        </Anchor>
      </Group>
      <Table verticalSpacing="sm" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Time</Table.Th>
            <Table.Th>Patient</Table.Th>
            <Table.Th>Type</Table.Th>
            <Table.Th>Reason</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>Action</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {appointments.map((a) => (
            <Table.Tr key={`${a.time}-${a.name}`}>
              <Table.Td>
                <Text fw={500}>{a.time}</Text>
              </Table.Td>
              <Table.Td>
                <Group gap="sm" wrap="nowrap">
                  <Avatar radius="xl" size="sm" color="ayurveda">
                    {a.name.split(' ').map((n) => n[0]).join('')}
                  </Avatar>
                  <Box>
                    <Text size="sm" fw={500}>
                      {a.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {a.age} Y · {a.gender}
                    </Text>
                  </Box>
                </Group>
              </Table.Td>
              <Table.Td>
                <Badge
                  variant="light"
                  color={a.type === 'Video' ? 'ayurveda' : 'yellow'}
                  radius="sm"
                  size="md"
                >
                  {a.type}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Text size="sm">{a.reason}</Text>
              </Table.Td>
              <Table.Td>
                <Badge variant="light" color="blue" radius="sm" size="md">
                  {a.status}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Group gap={4} wrap="nowrap">
                  {a.cta === 'start' ? (
                    <Button size="xs" color="ayurveda">
                      Start Consultation
                    </Button>
                  ) : (
                    <Button size="xs" variant="default">
                      View Details
                    </Button>
                  )}
                  <ActionIcon variant="subtle" color="gray" aria-label="More">
                    <IconDotsVertical size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
      <Group justify="center" mt="sm">
        <Anchor size="sm" c="dimmed">
          View all appointments ⌄
        </Anchor>
      </Group>
    </Card>
  );
}

function QuickActionsCard({ onNewPatient }: { onNewPatient: () => void }): JSX.Element {
  const actions = [
    { icon: <IconUserPlus size={20} />, label: 'New Patient', onClick: onNewPatient },
    { icon: <IconDeviceDesktop size={20} />, label: 'Start Consultation' },
    { icon: <IconClipboardList size={20} />, label: 'Create Prescription' },
    { icon: <IconCalendarPlus size={20} />, label: 'Add Follow Up' },
    { icon: <IconSparkles size={20} />, label: 'AI Assistant' },
    { icon: <IconHeartbeat size={20} />, label: 'Health Programs' },
  ];
  return (
    <Card withBorder radius="lg" padding="lg" bg="white">
      <Text fw={600} mb="md">
        Quick Actions
      </Text>
      <SimpleGrid cols={3} spacing="sm">
        {actions.map((a) => (
          <UnstyledButton
            key={a.label}
            onClick={a.onClick}
            style={{
              borderRadius: 12,
              padding: 12,
              border: '1px solid var(--mantine-color-gray-2)',
              textAlign: 'center',
            }}
          >
            <Stack gap={6} align="center">
              <ThemeIcon size={36} radius="md" variant="light" color="ayurveda">
                {a.icon}
              </ThemeIcon>
              <Text size="xs" fw={500} c="dark">
                {a.label}
              </Text>
            </Stack>
          </UnstyledButton>
        ))}
      </SimpleGrid>
    </Card>
  );
}

function FollowUpRemindersCard(): JSX.Element {
  return (
    <Card withBorder radius="lg" padding="lg" bg="white">
      <Group justify="space-between" mb="sm">
        <Text fw={600}>Follow Up Reminders</Text>
        <Anchor size="sm" c="ayurveda.8">
          View All
        </Anchor>
      </Group>
      <Stack gap="sm">
        {FOLLOW_UPS.map((f) => (
          <Group key={f.name} justify="space-between" wrap="nowrap">
            <Group gap="sm" wrap="nowrap">
              <ThemeIcon variant="light" color="gray" radius="xl" size={32}>
                <IconClock size={16} />
              </ThemeIcon>
              <Box>
                <Text size="sm" fw={500}>
                  {f.name}
                </Text>
                <Text size="xs" c="dimmed">
                  Follow up on {f.date}
                </Text>
              </Box>
            </Group>
            <Text size="xs" c="orange.7" fw={500}>
              {f.when}
            </Text>
          </Group>
        ))}
      </Stack>
    </Card>
  );
}

function RecentPatientsCard({
  patients,
  onClick,
}: {
  patients: Patient[] | null;
  onClick: (p: Patient) => void;
}): JSX.Element {
  return (
    <Card withBorder radius="lg" padding="lg" bg="white" h="100%">
      <Group justify="space-between" mb="sm">
        <Text fw={600}>Recent Patients</Text>
        <Anchor size="sm" c="ayurveda.8">
          View All
        </Anchor>
      </Group>
      {patients === null ? (
        <Group justify="center" py="md">
          <Loader size="sm" />
        </Group>
      ) : patients.length === 0 ? (
        <Text size="sm" c="dimmed">
          No patients yet.
        </Text>
      ) : (
        <Stack gap="sm">
          {patients.map((p) => {
            const display = getDisplayString(p);
            const meta = [
              p.meta?.lastUpdated ? new Date(p.meta.lastUpdated).toLocaleDateString() : null,
              p.birthDate ? calculateAgeString(p.birthDate) : null,
            ]
              .filter(Boolean)
              .join(' · ');
            return (
              <Group key={p.id} justify="space-between" wrap="nowrap">
                <Group gap="sm" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                  <Avatar radius="xl" color="ayurveda">
                    {display.split(' ').slice(0, 2).map((s) => s[0]).join('')}
                  </Avatar>
                  <Box style={{ minWidth: 0 }}>
                    <Text size="sm" fw={500} truncate>
                      {display}
                    </Text>
                    <Text size="xs" c="dimmed" truncate>
                      {meta || '—'}
                    </Text>
                  </Box>
                </Group>
                <ActionIcon variant="subtle" color="gray" aria-label="Open" onClick={() => onClick(p)}>
                  <IconStethoscope size={16} />
                </ActionIcon>
              </Group>
            );
          })}
        </Stack>
      )}
    </Card>
  );
}

function AiInsightsCard(): JSX.Element {
  return (
    <Card withBorder radius="lg" padding="lg" bg="white" h="100%">
      <Group gap="xs" mb="sm">
        <Text fw={600}>AI Insights</Text>
        <Badge color="ayurveda" variant="light" size="sm">
          New
        </Badge>
      </Group>
      <Paper bg="ayurveda.0" radius="md" p="md" withBorder={false}>
        <Text size="sm" c="dark.6" mb="sm">
          Based on patient data, these insights may help
        </Text>
        <Stack gap={8}>
          {AI_INSIGHTS.map((line) => (
            <Group key={line} gap="xs" wrap="nowrap" align="flex-start">
              <ThemeIcon size={18} radius="xl" color="ayurveda" variant="filled">
                <IconCheck size={12} />
              </ThemeIcon>
              <Text size="sm" c="dark.7">
                {line}
              </Text>
            </Group>
          ))}
        </Stack>
      </Paper>
      <Button color="ayurveda" fullWidth mt="sm" leftSection={<IconSparkles size={16} />}>
        Open AI Assistant
      </Button>
    </Card>
  );
}

function TodayScheduleCard(): JSX.Element {
  return (
    <Card withBorder radius="lg" padding="lg" bg="white">
      <Group justify="space-between" mb="sm">
        <Text fw={600}>Today's Schedule</Text>
        <Anchor size="sm" c="ayurveda.8">
          View Full Day ›
        </Anchor>
      </Group>
      <Stack gap="sm">
        {SCHEDULE.map((s, i) => (
          <Group key={s.time} wrap="nowrap" align="center">
            <Badge
              radius="sm"
              variant="light"
              color={i === 0 ? 'blue' : 'orange'}
              size="lg"
              style={{ minWidth: 130, justifyContent: 'center' }}
            >
              {s.time}
            </Badge>
            <Box>
              <Text size="sm" fw={500}>
                {s.label}
              </Text>
              <Text size="xs" c="dimmed">
                {s.detail}
              </Text>
            </Box>
          </Group>
        ))}
      </Stack>
      <Divider my="sm" />
      <Button variant="light" color="ayurveda" fullWidth leftSection={<IconPlus size={16} />}>
        Add Slot
      </Button>
    </Card>
  );
}
