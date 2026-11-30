// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciężarówki III (cie) - XVIII OIJ, III etap

    Obserwacje:
    1. Grupa ciężarówek spotka się najwcześniej po czasie równym połowie odległości między skrajnymi
       z nich - wystarczy spotkać się dokładnie w środku tego odcinka.
    2. Opłaca się wybrać K ciężarówek stojących kolejno (w posortowanej kolejności pozycji):
       każdy inny wybór K ciężarówek ma nie mniejszą rozpiętość.
    3. Wynik = min (x_{i+K-1} - x_i) / 2 po kolejnych oknach. Rozpiętość jest całkowita, więc wynik
       jest liczbą całkowitą albo ma końcówkę .5.
    Złożoność: O(długość napisu).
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
    string s;
    int K;
    cin >> s >> K;
    vector<int> x; // pozycje ciężarówek (rosnąco)
    for(int i = 0; i < (int)s.size(); i++)
        if(s[i] == 'X') x.pb(i);

    int best = INT_MAX; // najmniejsza rozpiętość K kolejnych ciężarówek
    for(int i = 0; i + K - 1 < (int)x.size(); i++) best = min(best, x[i + K - 1] - x[i]);

    cout << best / 2;
    if(best % 2) cout << ".5";
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
