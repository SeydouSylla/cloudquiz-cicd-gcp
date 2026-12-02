// DÉMONSTRATION : ce test échoue volontairement.
// Il prouve qu'un test en échec arrête le pipeline Cloud Build à l'étape « test » :
// l'image n'est pas construite et la version en ligne ne change pas.
// Il est retiré juste après par un « git revert ».

const { test } = require('node:test');
const assert = require('node:assert/strict');

test('démonstration : test volontairement en échec', () => {
  assert.equal(1 + 1, 3, 'Échec volontaire pour la démonstration du pipeline');
});
