/** The published register against the one inside IkirereSim 1.6.1: which models there are, and the level each one holds. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countAt, GROUPS, LEVELS, MODELS, type Level } from '../src/data/models.ts'
import { PAGES } from '../src/site.ts'

const REGISTER: Record<Level, string> = {
  unverified: 'assembly_geometry picture_formation sar_nisar_reader sar_picture_formation sar_scene_matching',
  analytical: 'atmosphere_drag attitude_dynamics battery disturbance_torques eclipse_illumination magnetic_field mass_properties observation_geometry payload_data_storage picture_atmosphere picture_detector picture_optics_transfer picture_ray_geometry picture_rayleigh picture_spectral_surface power_generation propulsion_budget requirement_evaluation sar_speckle_noise sar_x_band_calibration thermal_network trajectory_screening',
  reference: 'communications_link imaging orbit_propagation picture_spectral_gap_filling sar_range_doppler_geocoding sar_sentinel1_calibration traffic_sgp4',
  hardware: '',
  flight: '',
}

test('every model of the release is listed once, at the level the application gives it', () => {
  assert.equal(new Set(MODELS.map(m => m.id)).size, MODELS.length, 'a model is listed twice')
  for (const { id } of LEVELS) {
    assert.deepEqual(MODELS.filter(m => m.level === id).map(m => m.id).sort(), REGISTER[id].split(' ').filter(Boolean).sort(), id)
  }
  assert.equal(GROUPS.flatMap(g => g.models).length, 34)
})

test('every model says what it computes, how it was checked and what it leaves out', () => {
  for (const m of MODELS) {
    assert.ok(m.computes.length > 20 && m.checked.length > 20 && m.omits.length > 0, m.id)
    if (m.level === 'unverified') assert.equal(m.measured, undefined, `${m.id} is unverified, so it has no measured agreement to show`)
  }
})

test('the counts in the page description are the counts of the register', () => {
  const said = PAGES['/evidence'].description
  for (const [count, name] of [[countAt('reference'), 'reference-validated'], [countAt('analytical'), 'analytical'], [countAt('unverified'), 'unverified']]) assert.ok(said.includes(`${count} ${name}`), `${count} ${name}`)
})
