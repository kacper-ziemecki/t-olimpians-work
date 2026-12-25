// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trzeba zbudowac graf prosty o danych stopniach. Rozwiazanie na pewno istnieje.
// 2. Twierdzenie Havla-Hakimiego: miasto o najwiekszym stopniu d mozna polaczyc z d nastepnymi miastami
//    o najwiekszych stopniach i dalej rozwiazanie istnieje.
// 3. Powtarzamy to n razy, za kazdym razem sortujac miasta: O(n^2 log n) dla n = 500.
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
    vector<pair<int,int>> v(n);         // (ile polaczen brakuje, numer miasta)
    for(int i = 0; i < n; i++){
        cin >> v[i].first;
        v[i].second = i + 1;
    }
    while(!v.empty()){
        sort(v.begin(), v.end());
        auto [d, x] = v.back();
        v.pop_back();
        for(int i = 0; i < d; i++){
            auto &p = v[v.size() - 1 - i];
            p.first--;
            cout << x << ' ' << p.second << endl;
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
