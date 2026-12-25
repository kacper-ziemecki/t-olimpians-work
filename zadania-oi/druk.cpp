// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Lewy gorny rog musi pokryc poczatek szablonu, wiec szablon to poczatek pierwszego wiersza albo pierwszej kolumny.
// 2. Prostokat n x m da sie wylozyc paskami 1 x k tylko wtedy, gdy k dzieli n lub k dzieli m - zostaje malo dlugosci.
// 3. Idziemy wierszami. W pierwszym niepokrytym polu musi sie zaczynac szablon poziomy albo pionowy.
// 4. Gdyby pasowal poziomy, a wybralibysmy pionowy, to kolejne pola wiersza tez musialyby zaczynac szablon,
//    skad wszystkie litery szablonu sa rowne. Zatem dla niestalego szablonu: jesli poziomy pasuje, to trzeba go uzyc.
// 5. Szablon z samych rownych liter dziala tylko dla tabliczki z jednej litery (i wtedy zawsze).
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

int n,m;
vector<string> g,t;                          // tabliczka i jej transpozycja
bool mono;                                   // czy cala tabliczka to jedna litera

bool check(const string &s){
    int k=s.size();
    if(count(s.begin(),s.end(),s[0])==k) return mono;
    vector<int> h(m);                        // h[j] = pierwszy niepokryty wiersz kolumny j
    for(int i=0;i<n;i++)
        for(int j=0;j<m;){
            if(h[j]>i){
                j++;
                continue;
            }
            bool ok=j+k<=m && !memcmp(g[i].data()+j,s.data(),k);
            for(int q=j;ok && q<j+k;q++) ok=h[q]<=i;
            if(ok){
                j+=k;
                continue;
            }
            if(i+k>n || memcmp(t[j].data()+i,s.data(),k)) return false;
            h[j++]=i+k;
        }
    return true;
}

void solve(){
    cin >> n >> m;
    g.resize(n);
    for(auto &r:g) cin >> r;
    t.assign(m,string(n,' '));
    mono=true;
    for(int i=0;i<n;i++)
        for(int j=0;j<m;j++){
            t[j][i]=g[i][j];
            mono&=g[i][j]==g[0][0];
        }
    vector<int> res;
    for(int k=1;k<=max(n,m);k++){
        if(n%k && m%k) continue;
        if((k<=m && check(g[0].substr(0,k))) || (k<=n && check(t[0].substr(0,k)))) res.pb(k);
    }
    cout << res.size() << '\n';
    for(int i=0;i<(int)res.size();i++) cout << (i?" ":"") << res[i];
    cout << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
