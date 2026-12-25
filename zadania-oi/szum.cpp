// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. b_1 = -S (S - liczba jedynek), a b_{i+1} - b_i = 2a_i, wiec b to sciezka o krokach 0 lub +2 z -S do S.
// 2. Niech d_i = b_i - c_i. Suma |d_i| <= k <= 200, wiec |d_i| <= k oraz |S + c_1| + |S - c_{n+1}| <= k: kandydatow na S jest najwyzej 2k+1.
// 3. Dla ustalonego S: dp po pozycjach ze stanem d (koszt = suma |d| dotad), start d_1 = -S - c_1, koniec d_{n+1} = S - c_{n+1}. Odcinamy stany z kosztem + |d_koncowe| > k.
// 4. Stany z d != 0 szybko przekraczaja budzet, wiec zywych stanow jest malo. Dla pierwszego dobrego S powtarzamy dp z zapamietaniem wyborow i odtwarzamy ciag.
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

static char ibuf[1 << 16];
size_t ip = 0, ik = 0;
int gc(){
    if(ip == ik){ ik = fread(ibuf, 1, sizeof(ibuf), stdin); ip = 0; if(!ik) return -1; }
    return ibuf[ip++];
}
ll rdl(){
    int c = gc();
    bool neg = false;
    while(c != '-' && (c < '0' || c > '9')) c = gc();
    if(c == '-') neg = true, c = gc();
    ll x = 0;
    while(c >= '0' && c <= '9') x = x * 10 + c - '0', c = gc();
    return neg ? -x : x;
}

int n, k, Wd, WW;
vector<ll> c;
vector<ull> bits; // wybor a dla (pozycja, d)
const int INF = 1e9;

bool run(ll S, bool store){
    ll d1 = -S - c[1], e = S - c[n + 1];
    vector<int> cur(Wd, INF), nxt(Wd, INF), al, nal;
    cur[d1 + k] = llabs(d1);
    al.pb(d1 + k);
    if(store) bits.assign((size_t)(n + 2) * WW, 0);
    for(int i = 1; i <= n; i++){
        ll delta = c[i + 1] - c[i];
        for(int idx : al){
            ll d = idx - k;
            for(int a = 0; a < 2; a++){
                ll nd = d + 2 * a - delta;
                if(llabs(nd) > k) continue;
                int nc = cur[idx] + (int)llabs(nd);
                if(i < n){ if(nc + llabs(e) > k) continue; }
                else if(nd != e || nc > k) continue;
                int j = nd + k;
                if(nc < nxt[j]){
                    if(nxt[j] == INF) nal.pb(j);
                    nxt[j] = nc;
                    if(store){
                        ull& wd = bits[(size_t)(i + 1) * WW + j / 64];
                        if(a) wd |= 1ULL << (j % 64); else wd &= ~(1ULL << (j % 64));
                    }
                }
            }
        }
        for(int idx : al) cur[idx] = INF;
        swap(cur, nxt); swap(al, nal); nal.clear();
        if(al.empty()) return false;
    }
    return cur[e + k] <= k;
}

void solve(){
    n = rdl(); k = rdl();
    c.assign(n + 2, 0);
    for(int i = 1; i <= n + 1; i++) c[i] = rdl();
    Wd = 2 * k + 1;
    WW = (Wd + 63) / 64;
    // kandydaci na S posortowani po koszcie koncow
    vector<pair<ll,ll>> cand;
    for(ll S = max(0LL, -c[1] - k); S <= min((ll)n, -c[1] + k); S++){
        ll cost = llabs(S + c[1]) + llabs(S - c[n + 1]);
        if(cost <= k) cand.pb({cost, S});
    }
    sort(cand.begin(),cand.end());
    for(auto& pr : cand){
        ll S = pr.second;
        if(!run(S, false)) continue;
        run(S, true);
        // odtwarzanie od konca
        vector<int> a(n + 1);
        ll d = S - c[n + 1];
        for(int i = n; i >= 1; i--){
            int j = d + k;
            a[i] = bits[(size_t)(i + 1) * WW + j / 64] >> (j % 64) & 1;
            d = d - 2 * a[i] + (c[i + 1] - c[i]);
        }
        string out = "TAK\n";
        for(int i = 1; i <= n; i++){ out += char('0' + a[i]); out += (i < n ? ' ' : '\n'); }
        cout << out;
        return;
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
