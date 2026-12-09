// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Piramida liczbowa (max) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Element na piętrze t (licząc podstawę jako 0) to maksimum okna długości t + 1, więc suma piramidy
       to suma maksimów wszystkich spójnych podciągów.
    2. a_i jest (najbardziej lewym) maksimum przedziałów [l, r], gdzie l > poprzedni indeks z wartością >= a_i,
       a r < następny indeks z wartością > a_i. Wkład: a_i * (i - L) * (R - i). L i R ze stosu monotonicznego.
    3. Suma do ~1.25 * 10^17 - long long.
    Złożoność: O(n).
*/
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
    vector<long long> a(n);
    for(auto &x : a) cin >> x;
    vector<int> L(n), R(n), st;
    for(int i = 0; i < n; i++){
        while(!st.empty() && a[st.back()] < a[i]) st.pop_back();
        L[i] = st.empty() ? -1 : st.back(); // poprzedni >= a_i
        st.pb(i);
    }
    st.clear();
    for(int i = n - 1; i >= 0; i--){
        while(!st.empty() && a[st.back()] <= a[i]) st.pop_back();
        R[i] = st.empty() ? n : st.back();  // następny > a_i
        st.pb(i);
    }
    long long wynik = 0;
    for(int i = 0; i < n; i++) wynik += a[i] * (i - L[i]) * (R[i] - i);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
