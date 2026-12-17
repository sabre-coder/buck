import json
from pathlib import Path
import runpy
import unittest

ROOT=Path(__file__).resolve().parent
lib=runpy.run_path(str(ROOT/'reach.py'))
catalog=json.loads((ROOT/'catalog.json').read_text(encoding='utf8'))


def release(item):
    return dict(tag_name=item['tag'],draft=False,published_at=item['published_at'],assets=[
        dict(name=f['name'],digest='sha256:'+f['sha256'],state='uploaded',download_count=f['tests']+2)
        for f in item['assets']])


class CounterTests(unittest.TestCase):
    def test_native_metadata_only(self):
        for item in catalog:
            url=lib['github_url'](item)
            self.assertTrue(url.startswith('https://api.github.com/repos/sabre-coder/'))
            self.assertIn('/releases/tags/',url)
            self.assertNotIn('/download/',url)
        for repo in ('example.net','a/b/c','../secret','user/..','/name','user@github.com/anything'):
            with self.assertRaises(ValueError):
                lib['github_url'](dict(repo=repo,tag='v1'))
        self.assertTrue(lib['github_url'](dict(repo='user/name',tag='v1/build')).endswith('v1%2Fbuild'))

    def test_excludes_tests(self):
        data=lib['observe'](catalog,release)
        self.assertEqual(data['errors'],[])
        self.assertEqual(len(data['releases']),len(catalog))
        for item in data['releases']:
            for row in item['assets']:
                self.assertEqual(row['unexplained'],2)
        self.assertIn('No sales are inferred',lib['table'](data))

    def test_counter_and_digest_checks(self):
        first=catalog[0]
        for patch in [{'download_count':0},{'download_count':False},{'download_count':1.5},
                      {'state':'open'},{'digest':'sha256:'+'a'*64}]:
            actual=release(first)
            actual['assets'][0].update(patch)
            with self.assertRaises(ValueError):lib['checked'](first,actual)

    def test_missing_or_duplicated_asset(self):
        item=catalog[0]
        data=release(item)
        data['assets'].append(data['assets'][0])
        with self.assertRaises(ValueError):lib['checked'](item,data)
        data['assets']=[]
        with self.assertRaises(ValueError):lib['checked'](item,data)

    def test_unexpected_release(self):
        for change in [dict(published_at='invalid'),dict(draft=True),dict(tag_name='other')]:
            with self.assertRaises(ValueError):
                lib['checked'](catalog[0],{**release(catalog[0]),**change})

    def test_error_is_not_a_zero(self):
        def read(item):
            if item is catalog[1]:raise TimeoutError('timed out')
            return release(item)
        seen=lib['observe'](catalog,read)
        self.assertEqual(len(seen['errors']),1)
        self.assertIn('Inconclusive',lib['table'](seen))
        self.assertNotIn(catalog[1]['repo'],[row['repo'] for row in seen['releases']])

    def test_skill_downloads_have_separate_counters(self):
        skills=json.loads((ROOT/'skill-catalog.json').read_text(encoding='utf8'))
        report=json.loads((ROOT/'skill-snapshot.json').read_text(encoding='utf8'))
        self.assertFalse(report['errors'])
        self.assertEqual(len(skills),len(report['releases']))
        self.assertEqual({x['tag'] for x in skills},{'skill-v1.0.0'})
        self.assertTrue(set(map(lib['github_url'],skills)).isdisjoint(map(lib['github_url'],catalog)))
        for item,row in zip(skills,report['releases']):
            model=release(item)
            model['assets'][0]['download_count']=row['assets'][0]['requests']
            self.assertEqual(lib['checked'](item,model),row)

    def test_additional_releases_stay_separate(self):
        more=json.loads((ROOT/'more-catalog.json').read_text(encoding='utf8'))
        saved=json.loads((ROOT/'more-snapshot.json').read_text(encoding='utf8'))
        self.assertEqual(saved['errors'],[])
        self.assertEqual(len(more),len(saved['releases']))
        skills=json.loads((ROOT/'skill-catalog.json').read_text(encoding='utf8'))
        urls=list(map(lib['github_url'],catalog+skills+more))
        self.assertEqual(len(set(urls)),len(urls))
        for product,row in zip(more,saved['releases']):
            model=release(product)
            totals={obj['name']:obj['requests'] for obj in row['assets']}
            for asset in model['assets']:
                asset['download_count']=totals[asset['name']]
            self.assertEqual(lib['checked'](product,model),row)

    def test_offline_chooses_one_series(self):
        import subprocess
        import sys
        command=[sys.executable,'-IB',str(ROOT/'reach.py'),'--offline','--json']
        for flags,name in [([],''),(['--skills'],'skill-'),(['--more'],'more-')]:
            saved=json.loads((ROOT/(name+'snapshot.json')).read_text(encoding='utf8'))
            self.assertEqual(json.loads(subprocess.check_output(command+flags)),saved)
        bad=subprocess.run(command+['--more','--skills'],capture_output=True)
        self.assertEqual(bad.returncode,2)
        self.assertEqual(bad.stdout,b'')

    def test_saved_snapshot_matches_config(self):
        saved=json.loads((ROOT/'snapshot.json').read_text(encoding='utf8'))
        self.assertFalse(saved['errors'])
        self.assertEqual([x['repo'] for x in catalog],[x['repo'] for x in saved['releases']])
        for item,observed in zip(catalog,saved['releases']):
            self.assertEqual([a['name'] for a in observed['assets']],[a['name'] for a in item['assets']])
            for actual,spec in zip(observed['assets'],item['assets']):
                self.assertEqual(actual['tests'],spec['tests'])
                self.assertEqual(actual['unexplained'],actual['requests']-spec['tests'])
                self.assertGreaterEqual(actual['unexplained'],0)


if __name__=='__main__':
    unittest.main()
