// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Śpiew (spi) - VI OIG, etap I

    Obserwacje:
    1. Wolne miejsca rozdzielają uczniów na niezależne bloki sąsiadujących uczniów.
    2. W bloku długości L jeden śpiewnik obsługuje najwyżej 3 kolejnych uczniów (siebie i dwóch
       sąsiadów), a dając śpiewnik co trzeciemu (2., 5., ...) uzyskujemy ceil(L / 3).
    3. Wynik to suma ceil(L / 3) po blokach.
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
    string s;
    cin >> n >> s;
    n = s.size();
    long long wynik = 0;
    int dl = 0; // długość bieżącego bloku uczniów
    for(int i = 0; i <= n; i++){
        if(i < n && s[i] == 'Z') dl++;
        else { wynik += (dl + 2) / 3; dl = 0; }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
