// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ruch zachowuje sume fi^pole (fi - zloty podzial), bo fi^p + fi^(p+1) = fi^(p+2).
// 2. Stad 2 * fi^p = fi^(p+1) + fi^(p-2): dwa pionki z p mozna zamienic na pionki w p+1 i p-2.
// 3. Porzadkowanie: laczymy pary sasiadow w p+2 i rozbijamy podwojne pionki, az nic sie nie da zrobic.
// 4. Liczby pionkow sa duze, wiec wprowadzamy je bit po bicie od najstarszego: podwajamy ustawienie,
//    dodajemy kolejny bit i porzadkujemy. Na polach jest wtedy najwyzej kilka pionkow, wiec to szybkie.
// 5. Wynik wystaje tylko o okolo 40 pol poza dane pola.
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

const int M = 100, N = 10000 + 2 * M;       // M - margines z obu stron
int d[N + 5];

void porzadkuj(){
    vector<int> st;
    for(int p = 2; p < N - 2; p++) if(d[p]) st.pb(p);
    while(!st.empty()){
        int p = st.back();
        st.pop_back();
        for(int a : {p, p - 1}){            // pary (p, p+1) oraz (p-1, p)
            int m = min(d[a], d[a + 1]);
            if(!m) continue;
            d[a] -= m;
            d[a + 1] -= m;
            d[a + 2] += m;
            st.pb(a + 1);
            st.pb(a + 2);
        }
        if(d[p] > 1){                       // dwa pionki na jednym polu
            int m = d[p] / 2;
            d[p] -= 2 * m;
            d[p + 1] += m;
            d[p - 2] += m;
            st.pb(p - 2);
            st.pb(p + 1);
        }
    }
}

void solve(){
    int n;
    cin >> n;
    vector<pair<int,int>> v(n);
    for(auto &[p, c] : v) cin >> p >> c;
    for(int b = 30; b >= 0; b--){
        for(int p = 0; p < N; p++) d[p] *= 2;
        for(auto &[p, c] : v) d[p + M] += c >> b & 1;
        porzadkuj();
    }

    bool pierwszy = true;
    for(int p = 0; p < N; p++)
        if(d[p]){
            if(!pierwszy) cout << ' ';
            pierwszy = false;
            cout << p - M;
        }
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
