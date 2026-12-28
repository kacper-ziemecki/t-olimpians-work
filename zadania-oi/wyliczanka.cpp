// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Znamy kolejnosc wypadania, wiec w kazdej rundzie znamy dziecko zaczynajace i wypadajace. To daje reszte z dzielenia k przez liczbe dzieci w kolku.
// 2. Mamy uklad kongruencji modulo n, n-1, ..., 1. Laczymy je po kolei: gdy znamy k modulo L, sprawdzamy k, k+L, k+2L, ... az reszta bedzie dobra.
// 3. Dla modulu s wystarczy s prob, a NWW(1..20) miesci sie w int. Jesli zadna proba nie pasuje, odpowiedzia jest NIE.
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

void solve(){
    int n;
    cin >> n;
    vector<int> kto(n), kolko(n); // kto[i] - dziecko, ktore wypadlo jako i-te
    for(int i = 0; i < n; i++){
        int x;
        cin >> x;
        kto[x - 1] = i;
        kolko[i] = i;
    }
    long long k = 0, L = 1;
    int start = 0; // miejsce w kolku dziecka zaczynajacego runde
    for(int i = 0; i < n; i++){
        int s = n - i, p = find(kolko.begin(), kolko.end(), kto[i]) - kolko.begin();
        int r = ((p - start + 1) % s + s) % s;
        int proby = 0;
        while(k % s != r && proby < s){
            k += L;
            proby++;
        }
        if(k % s != r){
            cout << "NIE" << endl;
            return;
        }
        L = L / __gcd(L, (long long)s) * s;
        kolko.erase(kolko.begin() + p);
        start = s > 1 ? p % (s - 1) : 0;
    }
    cout << (k ? k : L) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
