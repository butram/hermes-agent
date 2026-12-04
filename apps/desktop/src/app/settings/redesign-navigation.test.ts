import { expect, it } from 'vitest'

import { TRANSLATIONS } from '@/i18n'

import { SECTIONS } from './constants'
import {
  REDESIGN_SETTINGS_SECTIONS,
  redesignSettingsLabels,
  redesignSettingsNavigation
} from './redesign-navigation'
import { redesignNavigationCopy } from './redesign-navigation-copy'

const copy = redesignNavigationCopy('en')
const labels = redesignSettingsLabels(TRANSLATIONS.en, copy)

it('orders Usage after Account & Plan and System before About & Updates', () => {
  expect(REDESIGN_SETTINGS_SECTIONS.indexOf('usage')).toBe(REDESIGN_SETTINGS_SECTIONS.indexOf('billing') + 1)
  expect(REDESIGN_SETTINGS_SECTIONS.indexOf('system')).toBe(REDESIGN_SETTINGS_SECTIONS.indexOf('about') - 1)
  expect(labels.usage).toBe(TRANSLATIONS.en.commandCenter.sections.usage)
  expect(labels.system).toBe(TRANSLATIONS.en.commandCenter.sections.system)
})

it('keeps every destination the redesign already showed, plus Providers & Keys under Advanced', () => {
  const groups = [
    ...SECTIONS.map(section => ({
      active: false,
      children: undefined,
      icon: section.icon,
      id: `config:${section.id}`,
      label: section.label,
      onSelect: () => {}
    })),
    ...['billing', 'providers', 'gateway', 'keybinds', 'notifications', 'sessions', 'plugins', 'about', 'usage', 'system'].map(
      id => ({ active: false, children: undefined, icon: SECTIONS[0].icon, id, label: id, onSelect: () => {} })
    )
  ]

  const ordered = redesignSettingsNavigation(groups, labels).map(group => group.id)

  expect(ordered.slice(0, 4)).toEqual(['billing', 'usage', 'config:appearance', 'notifications'])
  expect(ordered).toContain('sessions')
  expect(ordered).toContain('system')
  expect(ordered.at(-1)).toBe('config:advanced')
  expect(ordered.indexOf('system')).toBeLessThan(ordered.indexOf('about'))

  const advanced = redesignSettingsNavigation(groups, labels).at(-1)
  const advancedIds = advanced?.children?.map(child => child.id) ?? []

  expect(advancedIds).toContain('providers')
  expect(advancedIds).toContain('plugins')
})
