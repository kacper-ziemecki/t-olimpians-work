// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Apteka (apt) - VI OIG, etap I

    Obserwacje:
    1. Jaś idzie tylko do przodu, a osoba, z którą się zamienił, ląduje za nim - nie ma już
       znaczenia. Skok z miejsca j na miejsce osoby i (i > j) kosztuje (i - j) * c_i.
    2. Koszt rozkłada się na pojedyncze miejsca: każde pokonane miejsce p kosztuje c pierwszej
       osoby, na której miejscu Jaś wyląduje (o numerze >= p). Najtaniej jest więc płacić
       min(c_p, ..., c_n) za miejsce p - wystarczy lądować na kolejnych minimach sufiksowych.
    3. Wynik to suma minimów sufiksowych (do 10^15 - long long).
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
    vector<int> c(n);
    for(auto &x : c) cin >> x;
    long long wynik = 0, mn = LLONG_MAX;
    for(int i = n - 1; i >= 0; i--){
        mn = min(mn, (long long)c[i]); // min(c_i, ..., c_n)
        wynik += mn;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
