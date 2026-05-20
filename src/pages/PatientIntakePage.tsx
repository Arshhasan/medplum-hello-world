// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import { Button, Group, Select, Stack, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { normalizeErrorString } from '@medplum/core';
import type { Address, ContactPoint, HumanName, Patient } from '@medplum/fhirtypes';
import {
  AddressInput,
  ContactPointInput,
  DateTimeInput,
  Document,
  Form,
  FormSection,
  HumanNameInput,
  useMedplum,
} from '@medplum/react';
import { useState } from 'react';
import type { JSX } from 'react';
import { useNavigate } from 'react-router';

const EMPTY_NAME: HumanName = { use: 'official', given: [''], family: '' };
const EMPTY_ADDRESS: Address = { use: 'home', line: [''], city: '', state: '', postalCode: '' };
const EMPTY_PHONE: ContactPoint = { system: 'phone', use: 'mobile', value: '' };
const EMPTY_EMAIL: ContactPoint = { system: 'email', use: 'home', value: '' };

export function PatientIntakePage(): JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();

  const [name, setName] = useState<HumanName>(EMPTY_NAME);
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [phone, setPhone] = useState<ContactPoint>(EMPTY_PHONE);
  const [email, setEmail] = useState<ContactPoint>(EMPTY_EMAIL);
  const [birthDate, setBirthDate] = useState<string>('');
  const [gender, setGender] = useState<Patient['gender']>(undefined);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (): Promise<void> => {
    setSubmitting(true);
    const telecom = [phone, email].filter((c) => c.value);
    const patient: Patient = {
      resourceType: 'Patient',
      name: name.family || name.given?.[0] ? [name] : undefined,
      address: address.line?.[0] || address.city ? [address] : undefined,
      telecom: telecom.length ? telecom : undefined,
      birthDate: birthDate ? birthDate.slice(0, 10) : undefined,
      gender,
    };

    try {
      const created = await medplum.createResource(patient);
      showNotification({ color: 'green', message: 'Patient created' });
      navigate(`/Patient/${created.id}`);
    } catch (err) {
      showNotification({ color: 'red', message: normalizeErrorString(err), autoClose: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Document shadow="xs">
      <Stack>
        <Title order={2}>New Patient Intake</Title>
        <Text c="dimmed" size="sm">
          Fill out the form below to register a new patient.
        </Text>
        <Form onSubmit={handleSubmit}>
          <Stack gap="md">
            <FormSection title="Name" htmlFor="name">
              <HumanNameInput name="name" path="Patient.name" defaultValue={name} onChange={setName} />
            </FormSection>

            <FormSection title="Date of birth" htmlFor="birthDate">
              <DateTimeInput name="birthDate" defaultValue={birthDate} onChange={setBirthDate} />
            </FormSection>

            <FormSection title="Gender" htmlFor="gender">
              <Select
                id="gender"
                name="gender"
                data={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' },
                  { value: 'unknown', label: 'Unknown' },
                ]}
                value={gender ?? null}
                onChange={(v) => setGender((v as Patient['gender']) ?? undefined)}
                clearable
              />
            </FormSection>

            <FormSection title="Address" htmlFor="address">
              <AddressInput name="address" path="Patient.address" defaultValue={address} onChange={setAddress} />
            </FormSection>

            <FormSection title="Phone" htmlFor="phone">
              <ContactPointInput
                name="phone"
                path="Patient.telecom"
                defaultValue={phone}
                onChange={(v) => setPhone(v ?? EMPTY_PHONE)}
              />
            </FormSection>

            <FormSection title="Email" htmlFor="email">
              <ContactPointInput
                name="email"
                path="Patient.telecom"
                defaultValue={email}
                onChange={(v) => setEmail(v ?? EMPTY_EMAIL)}
              />
            </FormSection>

            <Group justify="flex-end">
              <Button variant="default" onClick={() => navigate(-1)} type="button">
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Create patient
              </Button>
            </Group>
          </Stack>
        </Form>
      </Stack>
    </Document>
  );
}
