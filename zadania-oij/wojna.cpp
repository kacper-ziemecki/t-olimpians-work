// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wojna (wojna) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Droga z bazą to droga, której drugi koniec w chwili podboju wciąż należy do Jasia.
    2. Droga J-J dostaje bazę dokładnie raz (przy podboju pierwszego z końców), droga z końcem
       należącym do Małgosi - nigdy. Wynik nie zależy od kolejności podbojów.
    3. Odpowiedź to liczba dróg, których oba końce należą do Jasia.
    Złożoność: O(N + D).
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
    int n, d;
    cin >> n >> d;
    string s;
    cin >> s;
    int wynik = 0;
    for(int i = 0; i < d; i++){
        int a, b;
        cin >> a >> b;
        if(s[a - 1] == 'J' && s[b - 1] == 'J') wynik++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
