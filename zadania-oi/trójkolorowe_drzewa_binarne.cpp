// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wazne jest tylko, czy wierzcholek jest zielony. Czerwony i niebieski sa symetryczne.
// 2. Zielony wierzcholek: zadne dziecko nie jest zielone.
// 3. Niezielony z jednym dzieckiem: dziecko jest dowolne z dwoch pozostalych kolorow, czyli zielone lub nie.
// 4. Niezielony z dwojgiem dzieci: dokladnie jedno z nich jest zielone.
// 5. Specyfikacje czytamy od konca ze stosem, wtedy dzieci sa policzone przed rodzicem.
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

struct stan{
    int z, n; // wynik, gdy wierzcholek jest zielony / niezielony
};

// najlepszy wynik; f to max albo min
template<typename F> int licz(const string &s, F f){
    vector<stan> st;
    for(int i = (int)s.size() - 1; i >= 0; i--){
        stan w = {1, 0};
        if(s[i] == '1'){
            stan a = st.back();
            st.pop_back();
            w = {1 + a.n, f(a.z, a.n)};
        }
        if(s[i] == '2'){
            stan a = st.back();
            st.pop_back();
            stan b = st.back();
            st.pop_back();
            w = {1 + a.n + b.n, f(a.z + b.n, a.n + b.z)};
        }
        st.pb(w);
    }
    return f(st[0].z, st[0].n);
}

void solve(){
    string s;
    cin >> s;
    cout << licz(s, [](int a, int b){ return max(a, b); }) << ' '
         << licz(s, [](int a, int b){ return min(a, b); }) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
