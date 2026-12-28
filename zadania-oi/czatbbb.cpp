// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kolejna litera zalezy tylko od ostatnich k liter (stanu) i licznikow. Gdy stan R wybral litere c, licznik c rosnie, wiec przy nastepnym spotkaniu R znow wybierze c. Kazdy stan ma wiec stala kolejna litere.
// 2. Dla stanow wystepujacych w S litere wyznaczaja zliczenia w S, dla nowych stanow jest to 'a'.
// 3. Gdy stan powtorzy sie podczas generowania, dalej tekst jest okresowy.
// 4. Ze stanu z S, po ktorym w S cos stoi, przechodzimy znow do stanu z S, a ciag nowych stanow po k krokach daje aaa...a. Dlatego powtorka nastapi po O(n) krokach.
// 5. Stany rozpoznajemy haszowaniem (dwa moduly) i tablica mieszajaca.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;
typedef unsigned long long ull;

const int SZ = 1 << 23;
const ull M1 = 1000000007, M2 = 998244353, B1 = 911382, B2 = 972663;
ull key[SZ];
int val[SZ], ids = 0;

// numer stanu o danym haszu; nowy stan dostaje kolejny numer
int get_id(ull h){
    h++; // 0 oznacza puste miejsce
    unsigned p = (unsigned)((h * 11400714819323198485ULL) >> 41);
    while(key[p] && key[p] != h) p = (p + 1) & (SZ - 1);
    if(!key[p]){ key[p] = h; val[p] = ids++; }
    return val[p];
}

void solve(){
    int n, k;
    ll a, b;
    string s;
    cin >> n >> k >> a >> b >> s;
    ull p1 = 1, p2 = 1, h1 = 0, h2 = 0;
    for(int i = 0; i < k; i++){
        p1 = p1 * B1 % M1;
        p2 = p2 * B2 % M2;
    }
    auto add = [&](char c){ // dopisz litere c na koncu okna
        h1 = (h1 * B1 + c) % M1;
        h2 = (h2 * B2 + c) % M2;
    };
    auto del = [&](char c){ // usun litere c z poczatku okna (po dopisaniu nowej)
        h1 = (h1 + M1 - p1 * c % M1) % M1;
        h2 = (h2 + M2 - p2 * c % M2) % M2;
    };
    auto cur = [&](){ return get_id(h1 << 32 | h2); };
    for(int i = 0; i < k; i++) add(s[i]);
    // zliczenia: po stanie id wystapila litera c
    vector<int> cnt((size_t)(n - k + 1) * 26, 0);
    for(int i = k; i < n; i++){
        cnt[(size_t)cur() * 26 + s[i] - 'a']++;
        add(s[i]);
        del(s[i - k]);
    }
    // generowanie az do powtorki stanu
    int old = (int)(cnt.size() / 26);
    vector<int> when;
    ll from = -1, per = 0;
    while((ll)s.size() < b){
        int id = cur(), len = (int)s.size();
        if(id >= (int)when.size()) when.resize(id + 1, 0);
        if(when[id]){
            from = when[id];
            per = len - from;
            break;
        }
        when[id] = len;
        int c = 0;
        if(id < old){
            int* t = &cnt[(size_t)id * 26];
            c = (int)(max_element(t, t + 26) - t);
        }
        s += (char)('a' + c);
        add(s.back());
        del(s[len - k]);
    }
    string out;
    for(ll p = a - 1; p < b; p++){
        out += p < (ll)s.size() ? s[p] : s[from + (p - from) % per];
    }
    cout << out << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
