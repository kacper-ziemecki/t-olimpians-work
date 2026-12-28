// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Program moze wygrac turniej dokladnie wtedy, gdy moze (posrednio) pokonac wszystkich, czyli gdy dochodzi sie od niego do wszystkich w grafie "a moze wygrac z b".
// 2. Program s z najmniejsza liczba znanych porazek moze bezposrednio pokonac najwiecej innych, wiec na pewno moze wygrac turniej.
// 3. Wygrac moga dokladnie ci, od ktorych da sie dojsc do s. Idziemy od s wstecz: przy programie x dolaczamy wszystkich, ktorzy nie przegrali na pewno z x.
// 4. Trzymamy liste jeszcze niedolaczonych. Przy x zostaja na niej tylko ci, z ktorymi x juz wygral, wiec calosc dziala w czasie O(n + liczba wynikow).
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
    vector<vector<int>> g(n + 1); // g[x] - z kim x juz wygral
    vector<int> por(n + 1);       // liczba znanych porazek
    for(int i = 1; i <= n; i++){
        int k;
        cin >> k;
        g[i].resize(k);
        for(int &x : g[i]) cin >> x, por[x]++;
    }
    int s = min_element(por.begin() + 1, por.end()) - por.begin();
    vector<int> q{s}, reszta, znak(n + 1);
    for(int i = 1; i <= n; i++) if(i != s) reszta.pb(i);
    for(int i = 0; i < (int)q.size(); i++){
        int x = q[i], ile = 0;
        for(int y : g[x]) znak[y] = x;
        for(int y : reszta){
            if(znak[y] == x) reszta[ile++] = y; // y na pewno przegra z x
            else q.pb(y);
        }
        reszta.resize(ile);
    }
    sort(q.begin(), q.end());
    cout << q.size();
    for(int x : q) cout << ' ' << x;
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
