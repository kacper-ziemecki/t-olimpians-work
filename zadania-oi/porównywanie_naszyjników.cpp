// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Naszyjniki sa takie same, gdy maja rowna dlugosc i rowny najmniejszy leksykograficznie obrot.
// 2. Naszyjnik moze miec 10^9 liter, wiec nie rozwijamy go. Hash prefiksu liczymy z opisu, a hash powtorzonego wzoru przez podwajanie.
// 3. Poczatki w kolejnych kopiach wzoru daja obroty ulozone monotonicznie, wiec wystarczy sprawdzic pierwsza i ostatnia kopie. Zostaje do 20000 kandydatow.
// 4. Najmniejszy obrot znajdujemy dwoma wskaznikami: gdy obroty i, j zgadzaja sie na k literach, a potem i jest wiekszy, to odpadaja poczatki od i do i + k.
// 5. Dlugosc wspolnego poczatku obrotow szukamy podwajaniem i binarnie na hashach.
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
const ll MOD = 2147483647, B = 911382323;
ll malaP[1 << 16], duzaP[1 << 16]; // B^i oraz B^(65536 * i)

ll pot(ll e){ return malaP[e & 65535] * duzaP[e >> 16] % MOD; }

struct naszyjnik{
    struct blok{
        ll pocz;          // ile liter jest przed blokiem
        ll h;             // hash wszystkiego przed blokiem
        string s;
        vector<ll> pre;   // hashe prefiksow wzoru
        ll razy[17];      // hash wzoru powtorzonego 2^i razy
    };
    vector<blok> b;
    ll len = 0, caly = 0;
    vector<ll> kand; // kandydaci na poczatek

    void wczytaj(){
        int n;
        cin >> n;
        b.resize(n);
        for(auto &x : b){
            ll l, k;
            cin >> l >> x.s >> k;
            x.pocz = len;
            x.pre = {0};
            for(char c : x.s) x.pre.pb((x.pre.back() * B + c) % MOD);
            x.razy[0] = x.pre[l];
            for(int i = 1; i < 17; i++) x.razy[i] = (x.razy[i - 1] * pot(min(l << (i - 1), 2000000000LL)) + x.razy[i - 1]) % MOD;
            for(int i = 0; i < l; i++) kand.pb(len + i);
            if(k > 1) for(int i = 0; i < l; i++) kand.pb(len + (k - 1) * l + i);
            len += l * k;
            x.h = caly;
            caly = hash(x, len - x.pocz);
        }
    }
    // hash prefiksu, ktory konczy sie t liter za poczatkiem bloku x
    ll hash(const blok &x, ll t) const {
        ll l = x.s.size(), w = x.h, k = t / l;
        for(int i = 0; i < 17; i++) if(k >> i & 1) w = (w * pot(l << i) + x.razy[i]) % MOD;
        return (w * pot(t % l) + x.pre[t % l]) % MOD;
    }
    const blok &znajdz(ll p) const { // blok z litera nr p
        int l = 0, r = b.size() - 1;
        while(l < r){
            int s = (l + r + 1) / 2;
            if(b[s].pocz <= p) l = s;
            else r = s - 1;
        }
        return b[l];
    }
    ll pref(ll p) const { // hash pierwszych p liter naszyjnika powtorzonego dwa razy
        if(p > len) return (caly * pot(p - len) + pref(p - len)) % MOD;
        if(p == len) return caly;
        auto &x = znajdz(p);
        return hash(x, p - x.pocz);
    }
    ll sub(ll i, ll hi, ll d) const { // hash d liter od pozycji i, hi = pref(i)
        return (pref(i + d) - hi * pot(d) % MOD + MOD) % MOD;
    }
    char litera(ll p) const {
        p %= len;
        auto &x = znajdz(p);
        return x.s[(p - x.pocz) % x.s.size()];
    }
    ll wspolne(ll i, ll j) const { // na ilu literach zgadzaja sie obroty od i oraz od j
        for(int k = 0; k < 4; k++) if(k < len && litera(i + k) != litera(j + k)) return k;
        ll hi = pref(i), hj = pref(j), l = 0, r = 8;
        auto rowne = [&](ll d){ return sub(i, hi, d) == sub(j, hj, d); };
        while(r <= len && rowne(r)) l = r, r *= 2;
        r = min(r, len + 1);
        while(r - l > 1){ // l pasuje, r nie pasuje
            ll s = (l + r) / 2;
            if(rowne(s)) l = s;
            else r = s;
        }
        return l;
    }
    ll najmniejszy(){ // hash najmniejszego obrotu
        int i = 0, j = 0, n = kand.size();
        while(i < n && j < n){
            if(i == j){ j++; continue; }
            ll p = kand[i], q = kand[j], k = wspolne(p, q);
            if(k >= len) break;
            if(litera(p + k) > litera(q + k)) while(i < n && kand[i] <= p + k) i++;
            else while(j < n && kand[j] <= q + k) j++;
        }
        ll p = kand[min(i, j)];
        return sub(p, pref(p), len);
    }
};

void solve(){
    malaP[0] = duzaP[0] = 1;
    for(int i = 1; i < 1 << 16; i++) malaP[i] = malaP[i - 1] * B % MOD;
    ll krok = malaP[65535] * B % MOD;
    for(int i = 1; i < 1 << 16; i++) duzaP[i] = duzaP[i - 1] * krok % MOD;
    naszyjnik a, b;
    a.wczytaj();
    b.wczytaj();
    cout << (a.len == b.len && a.najmniejszy() == b.najmniejszy() ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
