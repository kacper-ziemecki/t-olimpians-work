// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Oplaca sie zostawiac cale bloki jedynek. Zostawiony blok wewnatrz fragmentu kosztuje 2 zmiany, a blok dotykajacy brzegu fragmentu tylko 1.
// 2. Gdy fragment lezy w jednym bloku, odpowiedz jest od razu znana. W przeciwnym razie mamy brzegowe (byc moze uciete) bloki A i B oraz przedzial pelnych blokow jedynek w srodku.
// 3. Sprawdzamy 0, 1 lub 2 bloki brzegowe. Reszte zmian wydajemy na t najdluzszych blokow ze srodka, przy czym t to k/2, (k-1)/2 lub (k-2)/2, czyli tylko dwie kolejne wartosci.
// 4. Sume t najwiekszych liczb z przedzialu (oraz t-ta liczbe) podaje drzewo falkowe z sumami prefiksowymi.
// 5. Suma dlugosci to najwyzej 10^9, wiec roznych dlugosci jest ponizej 45000 i wystarczy 16 poziomow.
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

typedef pair<int,int> pii;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int LG = 16;
int n, q;
struct Node{ int zeros, sum; }; // liczba i suma elementow idacych w lewo (prefiksowo)
vector<Node> lev[LG];
int cntz[LG];
vector<int> vals; // rozne dlugosci malejaco

void build(vector<int> a){
    int len = (int)a.size();
    for(int b = LG - 1; b >= 0; b--){
        lev[b].assign(len + 1, {0, 0});
        vector<int> l, r;
        for(int i = 0; i < len; i++){
            lev[b][i + 1] = lev[b][i];
            if(a[i] >> b & 1) r.pb(a[i]);
            else{
                l.pb(a[i]);
                lev[b][i + 1].zeros++;
                lev[b][i + 1].sum += vals[a[i]];
            }
        }
        cntz[b] = (int)l.size();
        l.insert(l.end(), r.begin(),r.end());
        a.swap(l);
    }
}

// suma t najwiekszych w [l, r) oraz t-ta wartosc, 1 <= t <= r-l
pii top(int l, int r, int t){
    int s = 0, rk = 0;
    for(int b = LG - 1; b >= 0; b--){
        const Node &x = lev[b][l], &y = lev[b][r];
        int c = y.zeros - x.zeros;
        if(t > c){
            t -= c;
            s += y.sum - x.sum;
            rk |= 1 << b;
            l = cntz[b] + l - x.zeros;
            r = cntz[b] + r - y.zeros;
        }
        else{
            l = x.zeros;
            r = y.zeros;
        }
    }
    return {s + t * vals[rk], vals[rk]};
}

void solve(){
    n = rd(); q = rd();
    vector<int> p(n + 1, 0), one, pre = {0}; // poczatki blokow, dlugosci blokow jedynek i ich sumy
    for(int i = 0; i < n; i++){
        int d = rd();
        p[i + 1] = p[i] + d;
        if(i % 2 == 0){
            one.pb(d);
            pre.pb(pre.back() + d);
        }
    }
    vals = one;
    sort(vals.begin(),vals.end(), greater<int>());
    vals.erase(unique(vals.begin(),vals.end()), vals.end());
    vector<int> rk;
    for(int x : one) rk.pb((int)(lower_bound(vals.begin(),vals.end(), x, greater<int>()) - vals.begin()));
    build(rk);
    // pierwszy blok dla kazdego kawalka 1024 pozycji przyspiesza szukanie
    int S = p[n];
    vector<int> st(S / 1024 + 2, n - 1);
    for(int i = 0, b = 0; i * 1024LL < S; i++){
        while(p[b + 1] <= i * 1024) b++;
        st[i] = b;
    }
    auto block = [&](int x){
        int lo = st[x >> 10], hi = st[(x >> 10) + 1];
        return (int)(upper_bound(p.begin() + lo, p.begin() + hi + 1, x) - p.begin()) - 1;
    };
    while(q--){
        int l = rd() - 1, r = rd(), k = rd(); // fragment [l, r)
        int a = block(l), b = block(r - 1);
        if(a == b){
            cout << (a % 2 == 0 ? r - l : 0) << endl;
            continue;
        }
        int A = a % 2 == 0 ? p[a + 1] - l : 0, B = b % 2 == 0 ? r - p[b] : 0;
        int x = a / 2 + 1, y = max(x, (b - 1) / 2 + 1), c = y - x; // srodkowe bloki jedynek [x, y)
        int t = k / 2, now, less_one; // sumy dla t oraz t-1 blokow
        if(t > c) now = less_one = pre[y] - pre[x];
        else if(!t) now = less_one = 0;
        else{
            pii z = top(x, y, t);
            now = z.first;
            less_one = z.first - z.second;
        }
        int res = now;
        if(k >= 1) res = max(res, max(A, B) + (k % 2 ? now : less_one));
        if(k >= 2) res = max(res, A + B + less_one);
        cout << res << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
