// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pociąg (poc) - IV OIG, etap II

    Obserwacje:
    1. Kolejność odczepiania jest z góry ustalona: od ostatniego wagonu do pierwszego.
       Gdy pociąg jest w mieście, które zamówiło surowiec z ostatniego wagonu, zawsze opłaca
       się odczepić go od razu.
    2. Zamieniamy surowce na miasta: gdzie[s] = numer miasta, które zamówiło surowiec s
       (tablica indeksowana surowcem, bo surowce to liczby do 10^6).
    3. Na jednym okrążeniu pociąg mija miasta w kolejności 2, 3, ..., n, a na końcu wraca do
       miasta 1. Nadajemy im miejsca 1, 2, ..., n - 1 i n (miasto 1). Kolejny wagon zdążymy
       odczepić na tym samym okrążeniu tylko wtedy, gdy jego miasto ma dalsze miejsce niż
       miasto poprzedniego wagonu - inaczej trzeba zacząć nowe okrążenie.
    4. Na starcie pociąg stoi w mieście 1 (tak jakby kończył „zerowe” okrążenie). Jeśli
       ostatni wagon jedzie właśnie tam, odczepia go od razu - okrążenie liczymy dopiero
       od wyjazdu do miasta 2.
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

const int MAX = 1000005;
int wagon[MAX]; // wagon[i] - surowiec w i-tym wagonie od lokomotywy
int gdzie[MAX]; // gdzie[s] - numer miasta, które zamówiło surowiec s

void solve(){
    int n;
    cin >> n;
    for(int i = 1; i <= n; i++) cin >> wagon[i];
    for(int miasto = 1; miasto <= n; miasto++){
        int s;
        cin >> s;
        gdzie[s] = miasto;
    }

    int okrazenia = 0;
    int teraz = n; // miejsce na okrążeniu, w którym stoi pociąg (start: miasto 1)
    for(int i = n; i >= 1; i--){ // odczepiamy od ostatniego wagonu
        int miasto = gdzie[wagon[i]];
        int miejsce = (miasto == 1 ? n : miasto - 1);
        if(miejsce < teraz) okrazenia++; // to miasto już minęliśmy - nowe okrążenie
        teraz = miejsce;
    }
    cout << okrazenia << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
